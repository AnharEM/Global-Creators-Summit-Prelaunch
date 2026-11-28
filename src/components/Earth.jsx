import { useEffect, useRef } from 'react'
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import land from '../assets/earth-land.json'

// Coastlines from the public-domain Natural Earth 1:110m land dataset.
export default function Earth() {
  const globe = useRef(null)
  const coast = useRef(null)
  const grid = useRef(null)

  useEffect(() => {
    const el = globe.current
    const projection = geoOrthographic().translate([200, 200]).scale(164).precision(.65)
    const path = geoPath(projection)
    const meridians = geoGraticule10()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let yaw = -32, pitch = -18, pointer = null, frame = 0, visible = false

    function paint() {
      frame = 0
      const bounds = el.getBoundingClientRect()
      const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height)
      projection.rotate([yaw + (reduced.matches ? 0 : (progress - .5) * 100), pitch])
      coast.current.setAttribute('d', path(land))
      grid.current.setAttribute('d', path(meridians))
    }
    function schedule() { if (visible && !frame) frame = requestAnimationFrame(paint) }
    function down(e) {
      pointer = [e.clientX, e.clientY]
      el.setPointerCapture(e.pointerId)
    }
    function move(e) {
      if (!pointer) return
      yaw += (e.clientX - pointer[0]) * .45
      pitch = Math.max(-75, Math.min(75, pitch - (e.clientY - pointer[1]) * .45))
      pointer = [e.clientX, e.clientY]
      schedule()
    }
    function up() { pointer = null }
    function key(e) {
      const steps = {ArrowLeft:[-12,0], ArrowRight:[12,0], ArrowUp:[0,-10], ArrowDown:[0,10]}
      if (!steps[e.key]) return
      e.preventDefault()
      yaw += steps[e.key][0]
      pitch = Math.max(-75, Math.min(75, pitch + steps[e.key][1]))
      schedule()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() })
    observer.observe(el)
    paint()
    window.addEventListener('scroll', schedule, {passive:true})
    reduced.addEventListener('change',schedule)
    el.addEventListener('pointerdown',down)
    el.addEventListener('pointermove',move)
    el.addEventListener('lostpointercapture',up)
    el.addEventListener('keydown',key)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      reduced.removeEventListener('change',schedule)
      el.removeEventListener('pointerdown',down)
      el.removeEventListener('pointermove',move)
      el.removeEventListener('lostpointercapture',up)
      el.removeEventListener('keydown',key)
    }
  }, [])

  return <svg ref={globe} viewBox="0 0 400 400" className="vision-globe" role="img" tabIndex={0}
    aria-label="Globe of Earth. Drag or use the arrow keys to turn it.">
    <defs>
      <radialGradient id="globe-sea" cx=".32" cy=".25" r=".83"><stop stopColor="#0a244d"/><stop offset="1" stopColor="#020a1d"/></radialGradient>
      <linearGradient id="globe-land" x2=".7" y2="1"><stop stopColor="#c5d4ee"/><stop offset=".55" stopColor="#27cfff"/><stop offset="1" stopColor="#946cff"/></linearGradient>
    </defs>
    <circle cx="200" cy="200" r="183" fill="none" stroke="var(--line)" strokeWidth="5" strokeDasharray="1 11"/>
    <circle cx="200" cy="200" r="164" fill="url(#globe-sea)" stroke="var(--cyan)" />
    <path ref={grid} fill="none" stroke="var(--violet)" strokeOpacity=".35" strokeWidth=".65"/>
    <path ref={coast} fill="url(#globe-land)" stroke="var(--ink2)" strokeWidth=".5"/>
  </svg>
}
