export default function EditorialSteps({ items, className = '' }) {
  return <ol className={('editorial-steps ' + className).trim()}>
    {items.map(([title, description], index) => <li key={title}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div><h3>{title}</h3><p>{description}</p></div>
    </li>)}
  </ol>
}
