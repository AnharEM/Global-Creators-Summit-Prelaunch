export default function SectionIntro({ info, id }) {
  const { label, title, accent, lead } = info
  return (
    <div className="section-intro">
      <p className="eyebrow">{label}</p>
      <h2 id={id}>{accent && title.endsWith(accent) ? <>{title.slice(0, -accent.length)}<em><span>{accent}</span></em></> : title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  )
}
