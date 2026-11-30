import { lazy, startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { informationPages, policySections, sourceLines } from './informationPages'
import { updatePageHead } from './seo'
import { trackPageView } from './analytics'
import { isClarityPage, startClarity } from './clarity'

const pageEntry = {
  '/': '/src/Home.jsx',
  '/founding-participant': '/src/components/ParticipantPage.jsx',
  '/faq': '/src/components/KnowledgeBase.jsx',
}
const informationEntry = '/src/components/InformationPages.jsx'
const loadComponent = import.meta.glob([
  '/src/Home.jsx', '/src/components/{ParticipantPage,KnowledgeBase,InformationPages}.jsx',
])
const loadText = import.meta.glob('/pages/*.txt', {query:'?raw', import:'default'})
const NotFoundPage = lazy(async () => ({ default: (await loadComponent[informationEntry]()).NotFoundPage }))

const pages = {
  ...Object.fromEntries(Object.entries(pageEntry).map(([route, entry]) => [route, lazy(loadComponent[entry])])),
  ...Object.fromEntries(Object.entries(informationPages).map(([path, {title, source}]) => [
    path, lazy(async () => {
      const [{ContactPage, PolicyPage}, text] = await Promise.all([
        loadComponent[informationEntry](), loadText[source](),
      ])
      if (path === '/contact') {
        const lines = sourceLines(text)
        return {default: () => <ContactPage lines={lines} />}
      }
      const sections = policySections(text)
      return {default: () => <PolicyPage title={title} sections={sections} />}
    }),
  ])),
}
export const pagePaths = Object.keys(pages)

export function pageModules(route) {
  if (route === '/404') return [informationEntry]
  const source = informationPages[route]?.source
  return source ? [informationEntry, source + '?raw'] : [pageEntry[route] ?? pageEntry['/']]
}

export function currentRoute() {
  return window.location.pathname.replace(/\/$/, '') || '/'
}

export function pageRoute(path) {
  return Object.hasOwn(pages, path) ? path : '/404'
}

export default function App({ initialRoute } = {}) {
  const main = useRef(null)
  const [route, setRoute] = useState(() => initialRoute ?? currentRoute())
  const nextLocation = useRef(null)
  const previousRoute = useRef(null)
  const smoothReset = useRef(false)
  const Page = Object.hasOwn(pages, route) ? pages[route] : NotFoundPage

  useEffect(() => {
    function onPopState() {
      nextLocation.current = null
      const path = currentRoute()
      startTransition(() => setRoute(path))
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  useLayoutEffect(() => {
    // Keep fragment links on the visible page working while the next route loads.
    const destination = nextLocation.current
    if (destination?.pathname === route) {
      window.history.pushState(null, '', destination.href)
      nextLocation.current = null
    }
    updatePageHead(pageRoute(route))
    const anchor = window.location.hash.slice(1)
    const changed = previousRoute.current !== null && previousRoute.current !== route
    smoothReset.current = changed && !anchor && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (anchor) document.getElementById(anchor)?.scrollIntoView({behavior:'instant'})
    else if (!smoothReset.current) window.scrollTo({top:0, behavior:'instant'})
    if (changed && !anchor) main.current?.focus({preventScroll:true})
    previousRoute.current = route
  }, [route])

  useEffect(() => {
    trackPageView(pageRoute(route))
  }, [route])

  useEffect(startClarity, [])

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let stop
    let active = true
    function loadMotion() {
      if (reduced.matches) return
      reduced.removeEventListener('change', loadMotion)
      import('./motion').then(({ startMotion }) => {
        if (!active) return
        if (smoothReset.current && reduced.matches) window.scrollTo({top:0, behavior:'instant'})
        stop = startMotion(main.current, smoothReset.current && !reduced.matches)
      }).catch(() => {
        if (active && smoothReset.current) window.scrollTo({top:0, behavior:'instant'})
      })
    }
    reduced.addEventListener('change', loadMotion)
    loadMotion()
    return () => {
      active = false
      reduced.removeEventListener('change', loadMotion)
      stop?.()
    }
  }, [route])

  function navigate(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href]')
    if (!link || link.target || link.hasAttribute('download')) return
    const next = new URL(link.href)
    if (next.origin !== window.location.origin || !Object.hasOwn(pages, next.pathname)) return
    // Keep recorded pages and any page with a form in separate documents.
    if (isClarityPage(next) !== isClarityPage(window.location)) return
    if (next.pathname === route) {
      nextLocation.current = null
      startTransition(() => setRoute(route))
      const anchor = next.hash && document.getElementById(next.hash.slice(1))
      if (next.hash && !anchor) return
      event.preventDefault()
      smoothReset.current = false
      if (next.href !== window.location.href) window.history.pushState(null, '', next.href)
      if (anchor) anchor.scrollIntoView({behavior:'instant'})
      else window.scrollTo({top:0, behavior:'instant'})
      return
    }
    event.preventDefault()
    nextLocation.current = next
    startTransition(() => setRoute(next.pathname))
  }

  return (
    <div onClick={navigate}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar route={pageRoute(route)} />
      <main id="main-content" ref={main} tabIndex={-1}>
        <div className="reading-progress" aria-hidden="true" />
        <Page />
      </main>
      <Footer />
    </div>
  )
}
