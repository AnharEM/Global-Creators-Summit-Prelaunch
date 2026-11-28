import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

export function prerenderPages() {
  let config
  return {
    name: 'prerender-pages',
    apply: (_, { command, isSsrBuild }) => command === 'build' && !isSsrBuild,
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    async closeBundle() {
      if (!config.build.write) return
      const output = resolve(config.root, config.build.outDir)
      const index = resolve(output, 'index.html')
      const template = await readFile(index, 'utf8')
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
        const { renderPage, pagePaths, siteOrigin } = await import(pathToFileURL(resolve(serverOutput, 'prerender.mjs')).href)
        for (const path of [...pagePaths, '/404']) {
          const { head, body } = await renderPage(path)
          const html = template
            .replace(/<title data-seo>.*?<\/title>/, () => head)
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
