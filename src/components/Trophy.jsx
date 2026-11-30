import memento from '../assets/memento.webp'
import mementoSmall from '../assets/memento-560.webp'
import mementoMedium from '../assets/memento-840.webp'

const mementoSources = `${mementoSmall} 560w, ${mementoMedium} 840w, ${memento} 1122w`

export default function Trophy({ className = '', loading = 'lazy', children }) {
  return <div className={('memento ' + className).trim()}>
    {children}
    <div className="trophy-orbits" aria-hidden="true"><i /><i /><i /></div>
    <div className="trophy-stage">
      <span className="trophy-angle">
        <img src={memento} width="1122" height="1402" loading={loading} decoding="async"
          srcSet={loading === 'lazy' ? mementoSources : undefined}
          sizes={loading === 'lazy' ? 'auto, 100vw' : undefined}
          alt="Global Creators Summit founding participant memento concept" />
      </span>
    </div>
  </div>
}
