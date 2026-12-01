import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

export function prerenderPages() {
  let config
  let chunks
  return {
    name: 'prerender-pages',
    apply: (_, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    generateBundle(_, bundle) {
      chunks = new Map(Object.values(bundle)
        .filter(asset => asset.type === 'chunk')
        .map(chunk => [chunk.fileName, chunk]))
    },
    async closeBundle() {
      if (!config.build.write) return
      const output = resolve(config.root, config.build.outDir)
      const index = resolve(output, 'index.html')
      const builtIndex = await readFile(index, 'utf8')
      const openingLogo = builtIndex.match(/<picture class="opening-logo">\s*<source\s+media="([^"]+)"\s+srcset="([^"]+)"/i)
      // Use the same URL and media condition as the picture to preload only the visible logo.
      const openingLogoHint = openingLogo
        ? '<link rel="preload" as="image" fetchpriority="high" href="' + openingLogo[2] + '" media="' + openingLogo[1] + '">'
        : ''
      const template = builtIndex.replace(
        /(<title data-seo>.*?<\/title>)([\s\S]*?)(\n[ \t]*<link rel="stylesheet"[^>]*>)/,
        (_, title, scripts, stylesheet) => [stylesheet.trim(), openingLogoHint, title + scripts].filter(Boolean).join('\n    '),
      )
      if (!template.includes('<div id="root"></div>') || !template.includes('<title data-seo>')) {
        throw new Error('Missing SEO title or root element in the built HTML template.')
      }

      // Keep the temporary renderer in the project so Node can resolve React.
      const serverOutput = await mkdtemp(resolve(config.root, 'node_modules/.gcs-prerender-'))
      try {
        await build({
          root: config.root,
          configFile: config.configFile,
          mode: config.mode,
          logLevel: 'warn',
          build: { ssr: 'src/prerender.jsx', outDir: serverOutput, copyPublicDir: false },
        })
        const { renderPage, pageModules, pagePaths, siteOrigin } = await import(pathToFileURL(resolve(serverOutput, 'prerender.mjs')).href)
        const entries = new Map([...chunks.values()].map(chunk => [chunk.facadeModuleId, chunk.fileName]))
        const motionFile = entries.get(resolve(config.root, 'src/motion.js'))
        const assetHref = file => encodeURI(config.base + file).replaceAll('&', '&amp;')
        for (const path of [...pagePaths, '/404']) {
          const { head, body } = await renderPage(path)
          const preload = new Set()
          function addChunk(filename) {
            const chunk = chunks.get(filename)
            if (!chunk || chunk.isEntry || preload.has(filename)) return
            preload.add(filename)
            chunk.imports.forEach(addChunk)
          }
          if (config.build.modulePreload !== false) {
            for (const module of pageModules(path)) {
              const filename = entries.get(resolve(config.root, '.' + module))
              if (!filename) throw new Error('Missing page chunk for ' + module)
              addChunk(filename)
            }
          }
          const hints = [...preload].map(file =>
            '<link rel="modulepreload" crossorigin href="' + assetHref(file) + '">',
          )
          if (config.build.modulePreload !== false && motionFile) {
            hints.push('<link rel="preload" as="script" crossorigin fetchpriority="low" href="' +
              assetHref(motionFile) + '" media="(prefers-reduced-motion:no-preference)">')
          }
          if (path === '/') {
            // Start the first hero image before the browser parses the page body.
            const picture = body.match(/<picture[^>]*data-scene="1"[^>]*>(.*?)<\/picture>/s)?.[1]
            const mobileSource = picture?.match(/<source[^>]*>/i)?.[0]
            const mobile = mobileSource?.match(/\ssrcSet="([^"]+)"/i)?.[1]
            const mobileSizes = mobileSource?.match(/\ssizes="([^"]+)"/i)?.[1]
            const mobileMedia = mobileSource?.match(/\smedia="([^"]+)"/i)?.[1]
            const desktop = picture?.match(/<img[^>]*\ssrc="([^"]+)"/i)?.[1]
            if (mobile && mobileSizes && mobileMedia) {
              hints.unshift('<link rel="preload" as="image" fetchpriority="high" imagesrcset="' + mobile +
                '" imagesizes="' + mobileSizes + '" media="' + mobileMedia + '">')
            }
            if (desktop) hints.unshift('<link rel="preload" as="image" fetchpriority="high" href="' + desktop + '" media="(min-width:768px)">')
            // Set the mobile curtain's clock before the React entry and its dependencies execute.
            hints.push('<script defer src="' + assetHref('opening-clock.js') + '"></script>')
          }
          const html = template
            .replace(/<title data-seo>.*?<\/title>/, () => [head, ...hints].join('\n    '))
            .replace('<div id="root"></div>', () => '<div id="root" data-prerendered="' + path + '">' + body + '</div>')
          await writeFile(resolve(output, path === '/' ? 'index.html' : path.slice(1) + '.html'), html)
        }

        const urls = pagePaths.map(path => '  <url><loc>' + siteOrigin + path + '</loc></url>').join('\n')
        await writeFile(resolve(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n')
        await writeFile(resolve(output, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + siteOrigin + '/sitemap.xml\n')
        await writeFile(resolve(output, '_redirects'),
          pagePaths.filter(path => path !== '/').map(path => path + '/ ' + path + ' 301\n').join(''))
      } finally {
        await rm(serverOutput, { recursive: true, force: true })
      }
    },
  }
}
