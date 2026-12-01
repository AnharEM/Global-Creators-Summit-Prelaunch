import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createHeadingPlayback } from './headingPlayback'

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
    scroll.on('scroll', ({ isScrolling }) => {
      // ScrollTrigger already sees native touch, keyboard and scrollbar events.
      if (isScrolling !== 'native') ScrollTrigger.update()
    })
    // Advance smooth scrolling before GSAP renders this frame.
    gsap.ticker.add(tick, false, true)
    const context = gsap.context(scope => {
      gsap.to('.reading-progress', {scaleY: 1, ease:'none',
        scrollTrigger:{start:0, end:'max', scrub:true}})
      const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches
      let hovered
      let moveX, moveY
      let pointerFrame = 0
      let latestPointer
      function resetPointer() {
        if (!hovered) return
        moveX.tween.kill()
        moveY.tween.kill()
        gsap.to(hovered, {x:0,y:0,duration:.5,ease:'power3.out',clearProps:'transform',overwrite:true})
        hovered = null
      }
      function updatePointer() {
        pointerFrame = 0
        const event = latestPointer
        const target = event.target.closest('[data-spotlight], .route-secondary, .button:not(.magnet)')
        const button = target?.matches('.button,.route-secondary') ? target : null
        if (button !== hovered) resetPointer()
        if (!target) return
        const bounds = target.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width
        const y = (event.clientY - bounds.top) / bounds.height
        target.style.setProperty('--spot-x', x * 100 + '%')
        target.style.setProperty('--spot-y', y * 100 + '%')
        if (!button) return
        if (button !== hovered) {
          hovered = button
          gsap.killTweensOf(button, 'x,y')
          moveX = gsap.quickTo(button, 'x', {duration:.35})
          moveY = gsap.quickTo(button, 'y', {duration:.35})
        }
        moveX((x-.5)*9)
        moveY((y-.5)*7)
      }
      function pointer(event) {
        if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
        latestPointer = event
        if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer)
      }
      function leavePointer() {
        cancelAnimationFrame(pointerFrame)
        pointerFrame = 0
        resetPointer()
      }
      if (finePointer) {
        document.addEventListener('pointermove',pointer,{passive:true})
        document.addEventListener('pointerleave',leavePointer)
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
        const memento = trophyStage.closest('.memento')
        const hero = memento.closest('.participant-intro')
        const [from, to] = hero ? [1, 0] : [0, 1]
        const imageStates = [
          {yPercent:18, rotationY:-24, rotationZ:-5, scale:.8, opacity:.18},
          {yPercent:0, rotationY:0, rotationZ:0, scale:1, opacity:1},
        ]
        const orbitStates = [
          {rotationZ:-32, scale:.65, opacity:0},
          {rotationZ:0, scale:1, opacity:1},
        ]
        const trophy = gsap.timeline({defaults:{ease:'none'}, scrollTrigger:{
          trigger:memento,
          start:hero ? 'top 16%' : 'top 98%',
          end:hero ? 'bottom 18%' : 'bottom 12%',
          scrub:.45,
        }})
        const image = trophyStage.querySelector('img')
        const orbits = memento.querySelector('.trophy-orbits')
        trophy.fromTo(image, imageStates[from], imageStates[to], 0)
        trophy.fromTo(orbits, orbitStates[from], orbitStates[to], 0)
        const atmosphere = memento.querySelector('.trophy-atmosphere')
        if (!hero) {
          trophy.to(image, {...imageStates[0], yPercent:-12, rotationY:18}, .65)
          trophy.to(orbits, orbitStates[0], .65)
        }
        if (atmosphere) trophy.to(atmosphere, {scale:.8, opacity:0}, hero ? 0 : .65)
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
      // Build below-the-fold reveals before their sections reach the screen.
      const pendingReveals = new Map()
      const revealPreload = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          revealPreload.unobserve(entry.target)
          const prepare = pendingReveals.get(entry.target)
          pendingReveals.delete(entry.target)
          if (prepare) scope.add(prepare)
        }
      }, {rootMargin:'1000px 0px'})
      function prepareNear(element, prepare) {
        pendingReveals.set(element, prepare)
        revealPreload.observe(element)
      }
      const launchMetrics = root.querySelector('.scale .stats')
      if (launchMetrics) prepareNear(launchMetrics, () => {
        const launchReveal = gsap.timeline({
          scrollTrigger:{trigger:'#scale',start:'top 80%',once:true},
        })
        launchReveal
          .from(launchMetrics.children, {'--metric-line':0,duration:.55,stagger:.13,ease:'power3.out'}, .12)
          .from(launchMetrics.querySelectorAll('dt'), {
            clipPath:'inset(100% -12% 0 0)',y:16,opacity:.45,duration:.8,stagger:.13,ease:'power4.out',
          }, .12)
          .from(launchMetrics.querySelectorAll('dd'), {y:13,opacity:.35,duration:.55,stagger:.13,ease:'power3.out'}, .28)
        const format = new Intl.NumberFormat('en-US')
        for (const [index, display] of launchMetrics.querySelectorAll('dt [aria-hidden]').entries()) {
          const label = display.textContent
          const match = /^(\d[\d,]*)\+$/.exec(label.trim())
          if (!match) continue
          const number = {value:0}
          const total = Number(match[1].replaceAll(',', ''))
          launchReveal.to(number, {
            value:total,duration:1.05,ease:'power3.out',
            onUpdate:() => {
              const value = format.format(Math.round(number.value)) + '+'
              if (display.textContent !== value) display.textContent = value
            },
            onComplete:() => {display.textContent = label},
          }, .19 + index * .13)
        }
      })
      for (const grid of root.querySelectorAll('.reference-grid, .editorial-steps, .programme-days, .concept-purpose, .venue-details')) {
        prepareNear(grid, () => gsap.from(grid.children, {y:36, opacity:.3, duration:.72, stagger:.085, ease:'power2.out',
          scrollTrigger:{trigger:grid,start:'top 93%',once:true}}))
      }
      const disciplines = root.querySelector('.discipline-card')
      if (disciplines) prepareNear(disciplines, () => {
        const rows = disciplines.querySelectorAll('.discipline-list li')
        gsap.from(rows, {x:14, opacity:.4, duration:.58, stagger:.055, ease:'power3.out',
          scrollTrigger:{trigger:disciplines,start:'top 85%',once:true}})
      })
      const headings = Array.from(root.querySelectorAll('h1, h2, .impact h3, .interest-form h3, .social-handle'))
        .filter(heading => !heading.closest('dialog') && !heading.querySelector('a, button'))
      const headingPlayback = new Map()
      const originalTracking = new Map()
      const headingVisibility = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) headingPlayback.get(entry.target)?.rearm()
        }
      })

      function prepareHeading(heading, letterSpacing) {
        const accent = heading.querySelector('em, .hero-title-accent')
        const words = SplitText.create(heading, {
          type:'words', wordsClass:'scroll-word', ignore:accent || undefined, reduceWhiteSpace:false,
        }).words
        const pieces = accent ? [...words, accent] : words
        // Keep the original tracking inside words without compressing the spaces between them.
        if (words.length && parseFloat(letterSpacing) < 0) {
          originalTracking.set(heading, heading.style.letterSpacing)
          if (accent) originalTracking.set(accent, accent.style.letterSpacing)
          // Match GSAP's pixel rounding for the existing negative tracking.
          const tracking = -Math.round(-parseFloat(letterSpacing)) + 'px'
          for (const piece of pieces) piece.style.letterSpacing = tracking
          heading.style.letterSpacing = '0px'
        }
        const targets = pieces.slice(-3)
        if (!targets.length) return
        const animation = gsap.fromTo(targets, {yPercent:51, rotation:3, opacity:.32}, {
          yPercent:0, rotation:0, opacity:1, stagger:.14, duration:.8, ease:'power3.out', paused:true,
        })
        headingPlayback.set(heading, createHeadingPlayback(animation))
      }

      function prepareHeadings(nearby) {
        // Batch tracking reads before SplitText and GSAP mutate the headings.
        const styles = nearby.map(heading => getComputedStyle(heading).letterSpacing)
        nearby.forEach((heading, index) => prepareHeading(heading, styles[index]))
        // Measure trigger positions after all headings in this batch have been split and styled.
        for (const heading of nearby) {
          const playback = headingPlayback.get(heading)
          if (!playback) continue
          headingVisibility.observe(heading)
          ScrollTrigger.create({
            trigger:heading, start:'top 88%', end:'bottom 16%',
            onEnter:playback.enter, onEnterBack:playback.enter, onLeave:playback.leave, onLeaveBack:playback.leave,
          })
        }
      }

      // Prepare the headings near the viewport and leave the rest until scrolling brings them closer.
      const headingPreload = new IntersectionObserver(entries => {
        const nearby = entries.filter(entry => entry.isIntersecting).map(entry => entry.target)
        if (!nearby.length) return
        nearby.forEach(heading => headingPreload.unobserve(heading))
        const heights = nearby.map(heading => heading.getBoundingClientRect().height)
        scope.add(() => prepareHeadings(nearby))
        // New triggers measure themselves. Existing triggers need new positions only after reflow.
        if (nearby.some((heading, index) => heading.getBoundingClientRect().height !== heights[index])) {
          ScrollTrigger.refresh(true)
        }
      }, {rootMargin:'100% 0px'})
      const nearby = []
      for (const heading of headings) {
        const {top, bottom} = heading.getBoundingClientRect()
        if (top < innerHeight * 2 && bottom > -innerHeight) nearby.push(heading)
        else headingPreload.observe(heading)
      }
      prepareHeadings(nearby)

      return () => {
        revealPreload.disconnect()
        headingPreload.disconnect()
        headingVisibility.disconnect()
        for (const [heading, tracking] of originalTracking) heading.style.letterSpacing = tracking
        document.removeEventListener('pointermove',pointer)
        document.removeEventListener('pointerleave',leavePointer)
        cancelAnimationFrame(pointerFrame)
        if (hovered) {
          moveX.tween.kill()
          moveY.tween.kill()
          gsap.set(hovered,{clearProps:'transform'})
        }
        for (const display of launchMetrics?.querySelectorAll('dt [aria-hidden]') ?? []) {
          display.textContent = display.previousElementSibling.textContent
        }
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
