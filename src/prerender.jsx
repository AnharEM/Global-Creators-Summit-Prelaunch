import { createElement, Suspense } from 'react'
import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server'
import App from './App.jsx'
import { pageHead } from './seo.js'

export { pageModules, pagePaths } from './App.jsx'
export { siteOrigin } from './seo.js'

export async function renderPage(path) {
  const stream = await renderToReadableStream(
    <Suspense><App initialRoute={path} /></Suspense>,
  )
  await stream.allReady
  const body = await new Response(stream).text()

  const metadata = pageHead(path)
  if (path !== '/404' && !metadata.some(([tag]) => tag === 'link')) {
    throw new Error('Missing SEO metadata for ' + path)
  }
  const head = metadata.map(([tag, attributes, content]) => {
    const props = { ...attributes, 'data-seo': path }
    if (tag === 'script') props.dangerouslySetInnerHTML = { __html: content }
    else if (content) props.children = content
    return renderToStaticMarkup(createElement(tag, props))
  }).join('\n    ')

  return { head, body }
}
