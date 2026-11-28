import { useEffect, useRef } from 'react'

export default function Atmosphere({ className = '' }) {
  const host = useRef(null)
  useEffect(() => {
    const element = host.current
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let intersecting = false
    let disposed = false
    let visual
    let loading = false
    function updateMotion() {
      const visible = intersecting && !document.hidden && !preference.matches
      if (visible && !visual && !loading) {
        loading = true
        import('../summitAtmosphere').then(({ createAtmosphere }) => {
          if (disposed) return
          visual = createAtmosphere(element)
          updateMotion()
        }).catch(() => {})
      } else {
        visual?.setVisible(visible)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      updateMotion()
    })
    observer.observe(element)
    preference.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)
    return () => {
      disposed = true
      observer.disconnect()
      preference.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
      visual?.destroy()
    }
  }, [])
  return <div ref={host} className={('summit-atmosphere ' + className).trim()} aria-hidden="true" />
}
