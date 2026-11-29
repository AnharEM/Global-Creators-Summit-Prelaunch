import memento from '../assets/memento.webp'

export default function Trophy({ className = '', loading = 'lazy', children }) {
  return <div className={('memento ' + className).trim()}>
    {children}
    <div className="trophy-orbits" aria-hidden="true"><i /><i /><i /></div>
    <div className="trophy-stage">
      <span className="trophy-angle">
        <img src={memento} width="1122" height="1402" loading={loading} decoding="async"
          alt="Global Creators Summit founding participant memento concept" />
      </span>
    </div>
  </div>
}
