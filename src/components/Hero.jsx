import { useEffect, useState } from 'react'
import { content } from '../content'
import stage from '../assets/scene-1.webp'
import lounge from '../assets/scene-2.webp'
import billboard from '../assets/scene-3.webp'
import mobileStage from '../assets/scene-1-mobile.webp'
import mobileLounge from '../assets/scene-2-mobile.webp'
import mobileBillboard from '../assets/scene-3-mobile.webp'

const slides = [
  [stage, mobileStage, 'Creator showcase stage'],
  [lounge, mobileLounge, 'Speaker lounge'],
  [billboard, mobileBillboard, 'Global Creators Summit billboard'],
]
const heroTitle = content.hero.title.split(' ')
const summit = heroTitle.pop()

export default function Hero() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const timer = setInterval(() => {
      if (!document.hidden && !reduced.matches)
        setIndex(current => (current + 1) % slides.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section id="home" className="hero" aria-label="Global Creators Summit visual showcase">
      <div className="hero-art">
        {slides.map(([src, mobile, alt], i) => (
          <picture key={src} data-scene={i + 1} data-active={i === index} aria-hidden={i !== index}
            style={{'--scene-backdrop': `url("${mobile}")`}}>
            <source media={src === billboard ? '(max-width:1023px) and (orientation:portrait)' : '(max-width:599px)'} srcSet={mobile} />
            <img src={src} alt={alt} width="1600" height="900" fetchPriority={i === 0 ? 'high' : 'low'} />
          </picture>
        ))}
        <div className="film-lines" aria-hidden="true">{slides.map(([src],i) => <i key={src} data-active={i === index} />)}</div>
      </div>
      <div className="hero-copy">
        <p className="eyebrow">{content.footer.meta[0]}</p>
        <h1 aria-label={`${content.hero.title} ${content.hero.year}`}>
          {heroTitle.map(word => <span className="line-mask" key={word}><span>{word}</span></span>)}
          <span className="line-mask hero-title-accent">
            <span>{summit} {content.hero.year}</span>
          </span>
        </h1>
        <p className="tagline">{content.hero.tagline}</p>
        <div className="hero-actions"><a className="button magnet" href="#reserve"
          onPointerMove={event => {
            if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
            const rect = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.translate = `${(event.clientX - rect.left - rect.width/2)*.13}px ${(event.clientY - rect.top - rect.height/2)*.2}px`
          }} onPointerLeave={event => { event.currentTarget.style.translate = '' }}>{content.hero.cta}</a><small>{content.footer.meta[2]}</small></div>
      </div>
    </section>
  )
}
