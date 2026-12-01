import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { faqEntries } from '../faqContent'
import Breadcrumb from './Breadcrumb'

const categories = ['All', 'General & Summit', 'Eligibility & Selection', 'Recognition & Benefits', 'Application & Privacy']

const questions = faqEntries.map(([group, question, answer], index) => ({
  group, question, answer, index,
  searchableText: [group, question, ...answer].join(' ').toLowerCase(),
}))

export default function KnowledgeBase() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [expanded, setExpanded] = useState(new Set())
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matching = questions.filter(({group, searchableText}) => (category === 'All' || group === category) &&
    terms.every(term => searchableText.includes(term)))
  const allExpanded = matching.every(({index}) => expanded.has(index))
  const noneExpanded = matching.every(({index}) => !expanded.has(index))

  function updateAll(open) {
    setExpanded(previous => {
      const next = new Set(previous)
      for (const {index} of matching) open ? next.add(index) : next.delete(index)
      return next
    })
  }

  return <div className="dedicated-page knowledge-base">
    <section className="route-hero faq-hero">
      <div className="shell">
        <div>
          <Breadcrumb current="FAQ" />
          <p className="knowledge-label">Knowledge base</p>
          <h1>Frequently Asked <em><span>Questions</span></em></h1>
          <p className="lead">Explore the summit, Founding Participant eligibility, recognition, and the application preview.</p>
        </div>
      </div>
    </section>
    <div className="shell knowledge-content">
      <div className="route-card faq-tools">
        <div className="faq-tool-row">
          <label className="faq-search"><Search size={20} aria-hidden="true" /><span className="sr-only">Search questions</span>
            <input type="search" placeholder="Search questions..." value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <div className="faq-tool-actions">
            <button className="route-secondary" type="button" onClick={() => updateAll(true)} disabled={allExpanded}>Expand All</button>
            <button className="route-secondary" type="button" onClick={() => updateAll(false)} disabled={noneExpanded}>Collapse All</button>
          </div>
        </div>
        <label className="faq-category-picker">
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={event => setCategory(event.target.value)}>
            {categories.map(label => <option key={label} value={label}>{label === 'All' ? 'All categories' : label}</option>)}
          </select>
        </label>
        <div className="faq-filters" role="group" aria-label="Filter by category"><span>Filter:</span>
          {categories.map(label => <button type="button" key={label} aria-pressed={category === label} onClick={() => setCategory(label)}>{label}</button>)}
        </div>
      </div>
      <p className="faq-count" role="status">{matching.length} {matching.length === 1 ? 'question' : 'questions'}</p>
      <div className="knowledge-list">
        {matching.map(({group,question,answer,index}) => {
          const open = expanded.has(index)
          const id = 'faq-answer-' + index
          return <article data-spotlight className="route-card knowledge-item" key={index} data-open={open}>
            <h2><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setExpanded(previous => {
              const next = new Set(previous)
              open ? next.delete(index) : next.add(index)
              return next
            })}>
              <span className="faq-index">{index + 1}</span>
              <span><span className="faq-category">{group}</span><span className="faq-question">{question}</span></span>
              <ChevronDown size={22} className="faq-chevron" aria-hidden="true" />
            </button></h2>
            <div id={id} className="knowledge-answer" inert={!open}><div>{answer.map(text => <p key={text}>{text}</p>)}</div></div>
          </article>
        })}
        {!matching.length && <p className="route-card">No questions match. Try a different keyword or category.</p>}
      </div>
      <section className="route-card route-callout">
        <h2>Still have questions?</h2><a className="button" href="/contact">Let's Connect</a>
      </section>
    </div>
  </div>
}
