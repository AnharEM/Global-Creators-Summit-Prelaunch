import { readFile } from 'node:fs/promises'

const origin = 'https://globalcreatorssummit.com'
const keyLocation = origin + '/indexnow-key.txt'
const [mode, ...paths] = process.argv.slice(2)

if (!['--check', '--submit'].includes(mode) || !paths.length) {
  throw new Error('Usage: node scripts/indexnow.mjs --check|--submit /path [/another-path]')
}

const sitemap = await fetch(origin + '/sitemap.xml', { signal: AbortSignal.timeout(10_000) })
if (!sitemap.ok) throw new Error('Live sitemap returned HTTP ' + sitemap.status)
const publicUrls = new Set(Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]))
const urlList = [...new Set(paths.map(path => origin + path))]
if (!urlList.every(url => publicUrls.has(url))) {
  throw new Error('Every path must match an exact URL in the live sitemap.')
}

if (mode === '--check') {
  console.log('Verified public URLs:\n' + urlList.join('\n'))
} else {
  const key = (await readFile(new URL('../public/indexnow-key.txt', import.meta.url), 'utf8')).trim()
  const liveKey = await fetch(keyLocation, { signal: AbortSignal.timeout(10_000) })
  if (!liveKey.ok || (await liveKey.text()).trim() !== key) {
    throw new Error('The IndexNow verification file is not available on the live site.')
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(10_000),
  })
  if (![200, 202].includes(response.status)) {
    throw new Error('IndexNow returned HTTP ' + response.status)
  }
  console.log(`IndexNow returned HTTP ${response.status} for ${urlList.length} URL(s).`)
}
