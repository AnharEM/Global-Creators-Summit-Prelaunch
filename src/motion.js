import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function startMotion(root, resetScroll = false) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const scroll = new Lenis({ lerp: 0.13 })
    let drawerReveal
    function syncMenu() {
      drawerReveal?.revert()
      if (document.documentElement.dataset.menuOpen) {
        scroll.stop()
        drawerReveal = gsap.context(() => {
          gsap.from('#summit-menu nav a > span', {
            yPercent: 100, opacity: .35, stagger: .032, duration: .48, ease: 'power3.out',
          })
        })
      } else {
        scroll.start()
      }
    }
    const menuObserver = new MutationObserver(syncMenu)
    menuObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-menu-open'] })
    syncMenu()
    if (resetScroll) scroll.scrollTo(0, {duration:.45,force:true})
    const tick = seconds => scroll.raf(seconds * 1000)
    scroll.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    const context = gsap.context(() => {
      gsap.to('.reading-progress', {scaleY: 1, ease:'none',
        scrollTrigger:{start:0, end:'max', scrub:true}})
      const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
      const reactive = matchMedia('(hover: hover) and (pointer: fine)').matches
      let hovered
      function resetPointer() {
        if (!hovered) return
        gsap.to(hovered, {x:0,y:0,rotationX:0,rotationY:0,duration:.5,ease:'power3.out',clearProps:'transform',overwrite:true})
        hovered = null
      }
      function pointer(event) {
        if (event.pointerType !== 'mouse') return
        const target = event.target.closest('[data-tilt], [data-spotlight], .route-secondary, .button:not(.magnet)')
        if (target !== hovered) resetPointer()
        if (!target) return
        hovered = target
        const bounds = target.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width
        const y = (event.clientY - bounds.top) / bounds.height
        target.style.setProperty('--spot-x', x * 100 + '%')
        target.style.setProperty('--spot-y', y * 100 + '%')
        if (target.hasAttribute('data-tilt')) {
          gsap.to(target,{rotationY:(x-.5)*11,rotationX:(.5-y)*9,transformPerspective:700,duration:.45,overwrite:true})
        } else if (target.matches('.button,.route-secondary')) {
          gsap.to(target,{x:(x-.5)*9,y:(y-.5)*7,duration:.35,overwrite:true})
        }
      }
      if (reactive) {
        document.addEventListener('pointermove',pointer,{passive:true})
        document.addEventListener('pointerleave',resetPointer)
      }
      let removeTilt
      if (root.querySelector('.hero')) {
        gsap.from('.experience .lounge', {
          opacity: .8, ease: 'none',
          scrollTrigger: {trigger: '#experience', start: 'top 95%', end: 'top 42%', scrub: .4},
        })
        gsap.to('.hero-art', {yPercent:finePointer ? 19 : 6, ease:'none',
          scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}})
      }
      const trophyStage = root.querySelector('.trophy-stage')
      if (trophyStage) {
        const trophy = gsap.timeline({defaults:{ease:'none'}, scrollTrigger:{
          trigger:'.memento', start:'top 98%', end:'center 46%', scrub:.45,
        }})
        trophy.fromTo('.memento img', {yPercent:18, rotationY:-24, rotationZ:-5, scale:.8, opacity:.18},
          {yPercent:0, rotationY:0, rotationZ:0, scale:1, opacity:1}, 0)
        trophy.fromTo('.trophy-orbits', {rotationZ:-32, scale:.65, opacity:0},
          {rotationZ:0, scale:1, opacity:1}, 0)
        const tiltLayer = trophyStage.querySelector('.trophy-angle')
        const tiltX = gsap.quickTo(tiltLayer, 'rotationX', {duration:.65, ease:'power3.out'})
        const tiltY = gsap.quickTo(tiltLayer, 'rotationY', {duration:.65, ease:'power3.out'})
        function tilt(event) {
          if (event.pointerType !== 'mouse') return
          const rect = trophyStage.getBoundingClientRect()
          tiltY(((event.clientX - rect.left) / rect.width - .5) * 24)
          tiltX((.5 - (event.clientY - rect.top) / rect.height) * 12)
        }
        function settle() { tiltX(0); tiltY(0) }
        trophyStage.addEventListener('pointermove', tilt)
        trophyStage.addEventListener('pointerleave', settle)
        removeTilt = () => {
          trophyStage.removeEventListener('pointermove', tilt)
          trophyStage.removeEventListener('pointerleave', settle)
        }
      }
      const routeHero = root.querySelector('.route-hero .shell')
      if (routeHero) gsap.from(routeHero.children, {y:16, opacity:0, duration:.6, stagger:.08, clearProps:'opacity,transform', ease:'power2.out'})
      for (const card of root.querySelectorAll('.information-card')) {
        gsap.from(card, {y:18,opacity:.62,duration:.52,ease:'power3.out',clearProps:'opacity,transform',
          scrollTrigger:{trigger:card,start:'top 94%',once:true}})
      }
      const launchMetrics = root.querySelector('.scale .stats')
      if (launchMetrics) {
        const launchReveal = gsap.timeline({
          scrollTrigger:{trigger:'#scale',start:'top 80%',once:true},
        })
        launchReveal
          .from('#scale .scale-location', {x:-16,opacity:.35,duration:.55,ease:'power3.out'}, 0)
          .from(launchMetrics.children, {'--metric-line':0,duration:.55,stagger:.13,ease:'power3.out'}, .12)
          .from(launchMetrics.querySelectorAll('dt'), {
            clipPath:'inset(100% -12% 0 0)',y:16,opacity:.45,duration:.8,stagger:.13,ease:'power4.out',
          }, .12)
          .from(launchMetrics.querySelectorAll('dd'), {y:13,opacity:.35,duration:.55,stagger:.13,ease:'power3.out'}, .28)
        for (const [index, display] of Array.from(launchMetrics.querySelectorAll('dt [aria-hidden]')).entries()) {
          const match = /^(\d[\d,]*)\+$/.exec(display.textContent.trim())
          if (!match) continue
          const number = {value:0}
          const total = Number(match[1].replaceAll(',', ''))
          const format = new Intl.NumberFormat('en-US')
          launchReveal.to(number, {
            value:total,duration:1.05,ease:'power3.out',
            onUpdate:() => {display.textContent = format.format(Math.round(number.value)) + '+'},
          }, .19 + index * .13)
        }
      }
      for (const grid of root.querySelectorAll('.reference-grid, .editorial-steps, .programme-days, .concept-purpose, .venue-details')) {
        gsap.from(grid.children, {y:36, opacity:.3, duration:.72, stagger:.085, ease:'power2.out',
          scrollTrigger:{trigger:grid,start:'top 93%',once:true}})
      }
      const disciplines = root.querySelector('.discipline-card')
      if (disciplines) {
        const rows = disciplines.querySelectorAll('.discipline-list li')
        gsap.from(rows, {x:14, opacity:.4, duration:.58, stagger:.055, ease:'power3.out',
          scrollTrigger:{trigger:disciplines,start:'top 85%',once:true}})
      }
      const accents = root.querySelectorAll('.section-intro h2 em, .impact h3, .scale h2, .interest-form h3, .social-handle')
      for (const accent of accents) {
        const split = SplitText.create(accent, {type:'words', wordsClass:'scroll-word'})
        const words = split.words.slice(-3)
        gsap.fromTo(words, {yPercent:51, rotation:3, opacity:.32}, {
          yPercent:0, rotation:0, opacity:1, stagger:.14, duration:.8, ease:'power3.out',
          scrollTrigger:{trigger:accent, start:'top 88%', end:'bottom 16%', toggleActions:'restart complete restart complete'},
        })
      }

      return () => {
        document.removeEventListener('pointermove',pointer)
        document.removeEventListener('pointerleave',resetPointer)
        if (hovered) gsap.set(hovered,{clearProps:'transform'})
        removeTilt?.()
      }
    }, root)
    return () => {
      menuObserver.disconnect()
      drawerReveal?.revert()
      context.revert()
      gsap.ticker.remove(tick)
      scroll.destroy()
    }
  })
  return () => media.revert()
}
