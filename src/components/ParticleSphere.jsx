import { useEffect, useRef } from 'react'

export default function ParticleSphere() {
  const canvas = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    if (!ctx) return
    const points = Array.from({length: 560}, (_, i) => {
      const y = 1 - 2 * (i + .5) / 560
      const radius = Math.sqrt(1 - y*y)
      const angle = i * Math.PI * (3 - Math.sqrt(5))
      return [Math.cos(angle)*radius, y, Math.sin(angle)*radius]
    })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let rotation = 0, dragStart = null, visible = false, frame = 0
    function draw() {
      frame = 0
      ctx.clearRect(0,0,480,480)
      const angle = rotation + (reduced.matches ? 0 : el.getBoundingClientRect().top / innerHeight * .65)
      const cos = Math.cos(angle), sin = Math.sin(angle)
      for (const [x,y,z] of points) {
        const depth = x*sin + z*cos
        ctx.fillStyle = y > .32 ? '#27cfff' : y < -.32 ? '#ff35bb' : '#946cff'
        ctx.globalAlpha = .25 + (depth + 1)*.36
        ctx.beginPath()
        ctx.arc(240+(x*cos-z*sin)*192,240+y*186+(x*cos-z*sin)*34,1.2+(depth+1)*1.25,0,Math.PI*2)
        ctx.fill()
      }
    }
    function refresh() { if (visible && !frame) frame = requestAnimationFrame(draw) }
    function down(e) { dragStart = e.clientX; el.setPointerCapture(e.pointerId) }
    function move(e) {
      if (dragStart === null) return
      rotation += (e.clientX-dragStart)*.015
      dragStart = e.clientX
      refresh()
    }
    function release() { dragStart = null }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() })
    observer.observe(el)
    window.addEventListener('scroll',refresh,{passive:true})
    el.addEventListener('pointerdown',down)
    el.addEventListener('pointermove',move)
    el.addEventListener('lostpointercapture',release)
    reduced.addEventListener('change',refresh)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',refresh)
      el.removeEventListener('pointerdown',down)
      el.removeEventListener('pointermove',move)
      el.removeEventListener('lostpointercapture',release)
      reduced.removeEventListener('change',refresh)
    }
  }, [])
  return <canvas ref={canvas} width="480" height="480" aria-hidden="true" className="particle-sphere" />
}
