import { useLayoutEffect } from 'react'
import Hero from './components/Hero'
import Founding from './components/Founding'
import { Concept, Experience, Programme } from './components/Programme'
import { FAQ, Scale, Vision } from './components/SummitDetails'

export default function Home() {
  useLayoutEffect(() => {
    const curtain = document.querySelector('.opening-sequence')
    const hero = document.querySelector('.hero')
    if (!curtain?.getAnimations || !hero?.getAnimations || typeof CSSAnimation === 'undefined') return
    // Run the curtain and hero on the navigation clock so startup time cannot extend the reveal.
    for (const animation of [...curtain.getAnimations({subtree: true}), ...hero.getAnimations({subtree: true})]) {
      if (animation instanceof CSSAnimation) animation.startTime = 0
    }
  }, [])

  return <>
    <Hero /><Scale /><Founding /><Concept /><Programme /><Experience /><Vision /><FAQ />
  </>
}
