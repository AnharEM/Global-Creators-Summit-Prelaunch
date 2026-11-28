import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Founding from './components/Founding'
import { Concept, Experience, Programme } from './components/Programme'
import { FAQ, Scale, Vision } from './components/SummitDetails'
import { KnowledgeBase, ParticipantPage } from './components/RoutePages'
import Footer from './components/Footer'
import { ContactPage, PolicyPage } from './components/InformationPages'
import { informationPages } from './informationPages'

const titles = {
  '/': 'Global Creators Summit | Official Prelaunch Website',
  '/founding-participant': 'Become a Founding Participant | Global Creators Summit',
  '/faq': 'Frequently Asked Questions | Global Creators Summit',
  ...Object.fromEntries(Object.entries(informationPages).map(([path,{title}]) => [path, title + ' | Global Creators Summit'])),
}

function currentRoute() {
  return window.location.pathname.replace(/\/$/, '') || '/'
}

function Home() {
  useLayoutEffect(() => {
    const curtain = document.querySelector('.opening-sequence')
    const hero = document.querySelector('.hero')
    // Run the curtain and hero on the navigation clock so startup time cannot extend the reveal.
    for (const animation of [...curtain.getAnimations({subtree: true}), ...hero.getAnimations({subtree: true})]) {
      if (animation instanceof CSSAnimation) animation.startTime = 0
    }
  }, [])

  return <>
    <Hero /><Scale /><Founding /><Concept /><Programme /><Experience /><Vision /><FAQ />
  </>
}

export default function App() {
  const main = useRef(null)
  const [route, setRoute] = useState(currentRoute)
  const changed = useRef(false)
  const smoothReset = useRef(false)

  useEffect(() => {
    function onPopState() {
      setRoute(currentRoute())
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  useLayoutEffect(() => {
    document.title = titles[route] ?? titles['/']
    const anchor = window.location.hash.slice(1)
    smoothReset.current = changed.current && !anchor && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (anchor) document.getElementById(anchor)?.scrollIntoView({behavior:'instant'})
    else if (!smoothReset.current) window.scrollTo({top:0, behavior:'instant'})
    if (changed.current && !anchor) main.current?.focus({preventScroll:true})
    changed.current = true
  }, [route])

  useEffect(() => {
    let active = true
    let stop
    const reset = smoothReset.current
    import('./motion').then(({ startMotion }) => {
      if (active) stop = startMotion(main.current, reset)
    })
    return () => {
      active = false
      stop?.()
    }
  }, [route])

  function navigate(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target.closest('a[href]')
    if (!link || link.target || link.hasAttribute('download')) return
    const next = new URL(link.href)
    if (next.origin !== window.location.origin || !Object.hasOwn(titles, next.pathname)) return
    if (next.pathname === route && next.hash) return
    event.preventDefault()
    if (next.href !== window.location.href) window.history.pushState(null, '', next.href)
    if (next.pathname !== route) setRoute(next.pathname)
    else window.scrollTo({top:0, behavior:'instant'})
  }

  return (
    <div onClick={navigate}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar route={route} />
      <main id="main-content" ref={main} tabIndex={-1}>
        <div className="reading-progress" aria-hidden="true" />
        {route === '/founding-participant' ? <ParticipantPage /> : route === '/faq' ? <KnowledgeBase /> :
          route === '/contact' ? <ContactPage /> : informationPages[route] ? <PolicyPage key={route} route={route} /> : <Home />}
      </main>
      <Footer />
    </div>
  )
}
