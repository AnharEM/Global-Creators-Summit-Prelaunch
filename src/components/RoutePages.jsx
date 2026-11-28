import { useState } from 'react'
import { ArrowUpRight, BookOpenCheck, ChevronDown, Layers3, ScanLine, Search, Trophy as TrophyIcon } from 'lucide-react'
import { faqEntries, participantReference } from '../referenceContent'
import SectionIntro from './SectionIntro'
import ParticipantForm from './ParticipantForm'
import Trophy from './Trophy'
import Atmosphere from './Atmosphere'

const categories = ['All', 'General & Summit', 'Eligibility & Selection', 'Recognition & Benefits', 'Application & Privacy']

const recognitionIcons = [BookOpenCheck, ScanLine, TrophyIcon]
const questionMarkDepth = Array.from({length: 12}, (_, index) => index)

function RecognitionCards({ items }) {
  return <div className="reference-grid recognition-cards">
    {items.map(([title, description], index) => {
      const Icon = recognitionIcons[index]
      return <article key={title} className="route-card participant-card" data-spotlight>
        <div className="participant-card-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.65} /></div>
        <h3>{title}</h3><p>{description}</p>
      </article>
    })}
  </div>
}

export function EditorialSteps({ items, className = '' }) {
  return <ol className={('editorial-steps ' + className).trim()}>
    {items.map(([title, description], index) => <li key={title}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div><h3>{title}</h3><p>{description}</p></div>
    </li>)}
  </ol>
}

function Breadcrumb({ current }) {
  return <nav className="route-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">{current}</span></nav>
}

export function ParticipantPage() {
  const { home, benefits, eligibility, selection, questions } = participantReference
  return <div className="dedicated-page participant-page">
    <section className="route-hero participant-intro">
      <Atmosphere className="hero-atmosphere" />
      <div className="shell participant-hero">
        <div>
          <Breadcrumb current="Founding Participant" />
          <p className="eyebrow">{home.label}</p>
          <h1>{home.title.slice(0,-home.accent.length)}<em>{home.accent}</em></h1>
          <p className="lead">{home.lead}</p><p className="route-fee">{home.fee}</p>
          <div className="route-actions"><a className="button" href="#apply">{home.links[0]}</a><a className="route-secondary" href="#benefits">{home.links[1]}</a></div>
          <p className="route-note">{home.micro}</p>
        </div>
        <Trophy className="route-trophy" />
      </div>
    </section>
    <section id="benefits" className="section"><div className="shell">
      <SectionIntro id="benefits-title" info={benefits} />
      <RecognitionCards items={benefits.items} />
      <p className="route-note">{benefits.note}</p>
    </div></section>
    <section id="eligibility" className="section"><div className="shell split">
      <div><SectionIntro id="eligibility-title" info={eligibility} />{eligibility.body.map(text => <p className="route-note" key={text}>{text}</p>)}</div>
      <div className="route-card participant-card discipline-card" data-spotlight>
        <div className="discipline-heading">
          <div className="participant-card-icon" aria-hidden="true"><Layers3 size={24} strokeWidth={1.65} /></div>
          <h3>Creative disciplines</h3>
        </div>
        <ul className="discipline-list">
          {eligibility.disciplines.flatMap(row => row.split(' · ')).map(item => <li key={item}>{item}</li>)}
        </ul>
        <a className="route-link" href="/#tracks">Explore the summit creative tracks <ArrowUpRight size={18} aria-hidden="true" /></a>
      </div>
    </div></section>
    <section id="selection" className="section"><div className="shell editorial-layout">
      <div><SectionIntro id="selection-title" info={selection} /><p className="route-note">{selection.note}</p></div>
      <EditorialSteps items={selection.items} className="selection-steps" />
    </div></section>
    <ParticipantForm />
    <section className="section participant-questions" id="questions"><div className="shell route-callout">
      <div><SectionIntro id="questions-title" info={questions} />{questions.note && <p className="route-note">{questions.note}</p>}</div>
      <a className="button" href="/faq">View All FAQs →</a>
    </div></section>
  </div>
}

export function KnowledgeBase() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [expanded, setExpanded] = useState(new Set())
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matching = faqEntries.map(([group, question, answer], index) => ({group, question, answer, index}))
    .filter(({group,question,answer}) => (category === 'All' || group === category) &&
      terms.every(term => [group,question,...answer].join(' ').toLowerCase().includes(term)))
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
      <div className="shell faq-hero-layout">
        <div>
          <Breadcrumb current="FAQ" />
          <p className="knowledge-label">Knowledge base</p>
          <h1>Frequently Asked <em>Questions</em></h1>
          <p className="lead">Explore the summit, Founding Participant eligibility, recognition, and the application preview.</p>
        </div>
        <div className="faq-graphic" aria-hidden="true">
          <div className="faq-question-mark">
            {questionMarkDepth.map(layer => <span key={layer} style={{'--depth': layer}}>?</span>)}
            <span className="faq-question-face">?</span>
          </div>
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
        <h2>Still have questions?</h2><a className="button" href="/founding-participant">Explore Founding Participant →</a>
      </section>
    </div>
  </div>
}
