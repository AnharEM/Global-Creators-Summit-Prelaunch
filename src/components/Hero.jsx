import { useEffect, useRef, useState } from 'react'
import { content } from '../content'
import { shellContent } from '../shellContent'
import stage from '../assets/scene-1.webp'
import lounge from '../assets/scene-2.webp'
import billboard from '../assets/scene-3.webp'
import mobileStage from '../assets/scene-1-mobile-v2.webp'
import mobileLounge from '../assets/scene-2-mobile-v2.webp'
import mobileBillboard from '../assets/scene-3-mobile-v2.webp'
import mobileStage512 from '../assets/scene-1-mobile-v2-512.webp'
import mobileLounge512 from '../assets/scene-2-mobile-v2-512.webp'
import mobileBillboard512 from '../assets/scene-3-mobile-v2-512.webp'
import mobileStage768 from '../assets/scene-1-mobile-v2-768.webp'
import mobileLounge768 from '../assets/scene-2-mobile-v2-768.webp'
import mobileBillboard768 from '../assets/scene-3-mobile-v2-768.webp'
import mobileStage832 from '../assets/scene-1-mobile-v2-832.webp'
import mobileLounge832 from '../assets/scene-2-mobile-v2-832.webp'
import mobileBillboard832 from '../assets/scene-3-mobile-v2-832.webp'
import tabletStageBackdrop from '../assets/scene-1-mobile.webp'
import tabletLoungeBackdrop from '../assets/scene-2-mobile.webp'
import tabletBillboard from '../assets/scene-3-mobile.webp'

const slides = [
  [stage, `${mobileStage512} 512w, ${mobileStage768} 768w, ${mobileStage832} 832w, ${mobileStage} 936w`, tabletStageBackdrop, 'Creator showcase stage'],
  [lounge, `${mobileLounge512} 512w, ${mobileLounge768} 768w, ${mobileLounge832} 832w, ${mobileLounge} 936w`, tabletLoungeBackdrop, 'Speaker lounge'],
  [billboard, `${mobileBillboard512} 512w, ${mobileBillboard768} 768w, ${mobileBillboard832} 832w, ${mobileBillboard} 936w`, tabletBillboard, 'Global Creators Summit billboard'],
]

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [requestedThrough, setRequestedThrough] = useState(0)
  const images = useRef([])
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let current = 0
    let pending = false
    let active = true
    let firstReady = false

    function requestScene(scene) {
      if (active && !document.hidden && !reduced.matches) {
        setRequestedThrough(previous => Math.max(previous, scene))
      }
    }

    function prepareNext() {
      if (firstReady) requestScene((current + 1) % slides.length)
    }

    const firstImage = images.current[0]
    function onFirstImageSettled() {
      firstReady = true
      prepareNext()
    }
    firstImage.addEventListener('load', onFirstImageSettled)
    firstImage.addEventListener('error', onFirstImageSettled)
    if (firstImage.complete) onFirstImageSettled()
    reduced.addEventListener('change', prepareNext)
    document.addEventListener('visibilitychange', prepareNext)

    async function advance() {
      if (!firstReady || document.hidden || reduced.matches || pending) return
      pending = true
      for (let offset = 1; offset < slides.length; offset++) {
        const next = (current + offset) % slides.length
        const image = images.current[next]
        if (!active) break
        if (!image) {
          requestScene(next)
          break
        }
        try {
          await image.decode()
        } catch {
          continue
        }
        if (active && !document.hidden && !reduced.matches) {
          current = next
          setIndex(next)
          prepareNext()
        }
        break
      }
      pending = false
    }

    const timer = setInterval(advance, 3000)
    return () => {
      active = false
      clearInterval(timer)
      firstImage.removeEventListener('load', onFirstImageSettled)
      firstImage.removeEventListener('error', onFirstImageSettled)
      reduced.removeEventListener('change', prepareNext)
      document.removeEventListener('visibilitychange', prepareNext)
    }
  }, [])

  return (
    <section id="home" className="hero" aria-label="Global Creators Summit visual showcase">
      <div className="hero-art">
        {slides.slice(0, requestedThrough + 1).map(([src, mobile, tabletBackdrop, alt], i) => (
          <picture key={src} data-scene={i + 1} data-active={i === index} aria-hidden={i !== index}
            style={{'--scene-backdrop': `url("${tabletBackdrop}")`}}>
            <source media="(max-width:767px)" srcSet={mobile}
              sizes="max(100vw, 56.25vh)" width="936" height="1664" />
            {src === billboard && <source media="(max-width:1023px) and (orientation:portrait)" srcSet={tabletBillboard} />}
            <img ref={image => { images.current[i] = image }} src={src} alt={alt} width="1600" height="900"
              fetchPriority={i === 0 ? 'high' : 'low'} />
          </picture>
        ))}
        <div className="film-lines" aria-hidden="true">{slides.map(([src],i) => <i key={src} data-active={i === index} />)}</div>
      </div>
      <div className="hero-copy">
        <p className="eyebrow hero-edition">{shellContent.footer.meta[0]}</p>
        <h1 className="hero-title sr-only">
          <span>{content.hero.title.slice(0, -' Summit'.length)} </span>
          <span className="hero-title-accent"><span>Summit {content.hero.year}</span></span>
        </h1>
        <p className="tagline hero-tagline">{content.hero.tagline}</p>
        <div className="hero-actions"><a className="button magnet" href="#reserve"
          onPointerMove={event => {
            if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
            const rect = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.translate = `${(event.clientX - rect.left - rect.width/2)*.13}px ${(event.clientY - rect.top - rect.height/2)*.2}px`
          }} onPointerLeave={event => { event.currentTarget.style.translate = '' }}>{content.hero.cta}</a><small>{shellContent.footer.meta[2]}</small></div>
      </div>
    </section>
  )
}
