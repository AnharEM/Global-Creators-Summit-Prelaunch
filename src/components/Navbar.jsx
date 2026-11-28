import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { content } from '../content'
import logo from '../assets/summit-mark.png'
import { informationLinks, informationPages } from '../informationPages'

const links = content.nav.filter(([,href]) => ['#concept','#plan','#experience'].includes(href))
  .map(([label,href]) => [label, '/' + href])
links.unshift(['Home', '/'])
const contactLink = ['Contact', '/contact']
links.push(['FAQ', '/faq'], contactLink)
const primaryPages = [['Home', '/'], ['Become a Founding Member', '/founding-participant'], ['FAQ', '/faq'], contactLink]
const participantLinks = [['Home', '/'], ['Recognition', '/founding-participant#benefits'], ['Selection', '/founding-participant#selection'], ['FAQ', '/faq'], contactLink]
const faqLinks = [['Home', '/'], ['FAQ', '/faq'], contactLink]
const policyLinks = informationLinks.filter(([,href]) => href !== '/contact')

export default function Navbar({ route }) {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [compact, setCompact] = useState(false)
  const desktopLinks = route === '/founding-participant' ? participantLinks : route === '/faq' || informationPages[route] ? faqLinks : links
  useEffect(() => {
    const sections = desktopLinks.filter(([,href]) => href.startsWith(route + '#'))
      .map(([,href]) => document.getElementById(href.split('#')[1]))
    function update() {
      setCompact(window.scrollY > 72)
      const current = sections.filter(el => el && el.getBoundingClientRect().top < innerHeight * .42).at(-1)
      setActive(current ? '#' + current.id : '')
    }
    const desktop = matchMedia('(min-width:1024px)')
    function resize() { if (desktop.matches) dialog.current?.close() }
    setActive('')
    update()
    window.addEventListener('scroll',update,{passive:true})
    desktop.addEventListener('change',resize)
    return () => {
      window.removeEventListener('scroll',update)
      desktop.removeEventListener('change',resize)
      delete document.documentElement.dataset.menuOpen
    }
  }, [route, desktopLinks])
  function show() {
    dialog.current.showModal()
    document.documentElement.dataset.menuOpen = 'true'
    setOpen(true)
  }
  const toggleIcon = <span className="hamburger" aria-hidden="true"><i /><i /></span>
  return (
    <header className="masthead" data-route={route} data-compact={compact}>
      <div className="nav-bar">
        <a className="brand" href="/"><img src={logo} width="35" height="38" alt="" /><span>Global Creators Summit<small>{content.brand}</small></span></a>
        <nav className="desktop-nav" aria-label="Primary">{desktopLinks.map(([label, href]) => <a href={href} key={href} aria-current={route === href && (route !== '/' || !active) ? 'page' : active && route + active === href ? 'location' : undefined}>{label}</a>)}</nav>
        <a className="button nav-join" href={route === '/founding-participant' ? '#apply' : '/founding-participant'}
          aria-label={route === '/founding-participant' ? 'Start application' : 'Preregister'}>
          <span className="nav-join-full">{route === '/founding-participant' ? 'Start application' : 'Preregister'}</span>
          <span className="nav-join-short" aria-hidden="true">{route === '/founding-participant' ? 'Apply' : 'Join'}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button aria-controls="summit-menu" className="drawer-toggle" aria-label="Open menu" aria-expanded={open} onClick={show}><span className="toggle-word">Menu</span>{toggleIcon}</button>
      </div>
      <dialog id="summit-menu" ref={dialog} className="drawer" aria-label="Navigation menu" data-lenis-prevent onClose={() => {
        delete document.documentElement.dataset.menuOpen
        setOpen(false)
      }}>
        <div className="drawer-top"><span className="drawer-brand"><img src={logo} alt="" />{content.brand}</span><button className="drawer-toggle" aria-label="Close menu" onClick={() => dialog.current.close()}><span className="toggle-word">Close</span>{toggleIcon}</button></div>
        <nav aria-label="Main pages">{primaryPages.map(([label, href]) => (
          <a key={href} href={href} aria-current={route === href ? 'page' : undefined} onClick={() => dialog.current.close()}>
            <span>{label}</span>
          </a>
        ))}</nav>
        <nav className="drawer-information" aria-label="Contact and policies">
          {policyLinks.map(([label,href]) =>
            <a key={href} href={href} aria-current={route === href ? 'page' : undefined} onClick={() => dialog.current.close()}><span>{label}</span></a>
          )}
        </nav>
        <div className="drawer-edition">{content.footer.meta[0]}<span>{content.footer.meta[2]}</span></div>
      </dialog>
    </header>
  )
}
