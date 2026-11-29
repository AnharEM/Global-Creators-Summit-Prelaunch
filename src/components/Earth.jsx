import { useEffect, useRef } from 'react'

export default function Earth() {
  const globe = useRef(null)
  const coast = useRef(null)
  const grid = useRef(null)

  useEffect(() => {
    const el = globe.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let yaw = -32, pitch = -18, pointer = null, frame = 0, visible = false
    let drawGlobe, worker, disposed = false, loading = false, drawing = false
    let lastYaw, lastPitch

    function applyPaths([land, meridians]) {
      coast.current.setAttribute('d', land)
      grid.current.setAttribute('d', meridians)
    }
    function paint() {
      frame = 0
      if (!visible || drawing) return
      let heading = yaw
      if (!reduced.matches) {
        const bounds = el.getBoundingClientRect()
        const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height)
        heading += (progress - .5) * 100
      }
      if (heading === lastYaw && pitch === lastPitch) return
      lastYaw = heading
      lastPitch = pitch
      drawGlobe(heading, pitch)
    }
    function schedule() {
      if (visible && drawGlobe && !drawing && !frame) frame = requestAnimationFrame(paint)
    }
    function onScroll() {
      if (!reduced.matches) schedule()
    }
    function fallback() {
      worker?.terminate()
      worker = null
      drawGlobe = null
      lastYaw = undefined
      drawing = false
      import('./drawGlobe').then(({ createGlobePaths }) => {
        if (disposed) return
        const paths = createGlobePaths()
        drawGlobe = (yaw, pitch) => applyPaths(paths(yaw, pitch))
        schedule()
      }).catch(() => { loading = false })
    }
    function prepare() {
      if (loading) return
      loading = true
      try {
        worker = new Worker(new URL('./globe.worker.js', import.meta.url), {type:'module'})
        worker.onmessage = ({ data }) => {
          if (disposed) return
          drawing = false
          if (visible) applyPaths(data)
          else lastYaw = undefined
          schedule()
        }
        worker.onerror = fallback
        drawGlobe = (yaw, pitch) => {
          drawing = true
          worker.postMessage([yaw, pitch])
        }
      } catch {
        fallback()
      }
    }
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
    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      prepare()
      preload.disconnect()
    }, {rootMargin:'500px'})
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        prepare()
        schedule()
      }
    })
    preload.observe(el)
    observer.observe(el)
    window.addEventListener('scroll', onScroll, {passive:true})
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change',schedule)
    el.addEventListener('pointerdown',down)
    el.addEventListener('pointermove',move)
    el.addEventListener('lostpointercapture',up)
    el.addEventListener('keydown',key)
    return () => {
      disposed = true
      preload.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
      worker?.terminate()
      window.removeEventListener('scroll',onScroll)
      window.removeEventListener('resize',schedule)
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
