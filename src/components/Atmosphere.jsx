import { useEffect, useRef } from 'react'

export default function Atmosphere({ className = '' }) {
  const host = useRef(null)
  useEffect(() => {
    const element = host.current
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let disposed = false
    let visual
    let loading = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !preference.matches && !visual && !loading) {
        loading = true
        import('../summitAtmosphere').then(({ createAtmosphere }) => {
          if (disposed || preference.matches) return
          visual = createAtmosphere(element)
          visual?.setVisible(visible)
        }).catch(() => {})
      } else {
        visual?.setVisible(visible && !preference.matches)
      }
    })
    observer.observe(element)
    const updateMotion = () => visual?.setVisible(visible && !preference.matches)
    preference.addEventListener('change', updateMotion)
    return () => {
      disposed = true
      observer.disconnect()
      preference.removeEventListener('change', updateMotion)
      visual?.destroy()
    }
  }, [])
  return <div ref={host} className={('summit-atmosphere ' + className).trim()} aria-hidden="true" />
}
