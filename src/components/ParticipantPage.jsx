import { useEffect, useRef } from 'react'
import { ArrowUpRight, BookOpenCheck, Layers3, MapPin, ScanLine, Trophy as TrophyIcon } from 'lucide-react'
import { participantReference } from '../participantContent'
import SectionIntro from './SectionIntro'
import ParticipantForm from './ParticipantForm'
import Trophy from './Trophy'
import Atmosphere from './Atmosphere'
import Breadcrumb from './Breadcrumb'
import EditorialSteps from './EditorialSteps'

const recognitionIcons = [BookOpenCheck, ScanLine, TrophyIcon]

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

export default function ParticipantPage() {
  const { home, benefits, eligibility, selection, questions } = participantReference

  const attendanceArtwork = useRef(null)

  useEffect(() => {
    const artwork = attendanceArtwork.current
    const observer = new IntersectionObserver(([entry]) => {
      artwork.toggleAttribute('data-in-view', entry.isIntersecting)
    }, { threshold: 0.35 })

    observer.observe(artwork)
    return () => observer.disconnect()
  }, [])
  return <div className="dedicated-page participant-page">
    <section className="route-hero participant-intro">
      <div className="shell participant-hero">
        <div className="participant-hero-copy">
          <Breadcrumb current="Founding Participant" />

          <h1><span className="participant-edition-label">Launch Edition</span> <em><span>Q3 2027</span></em></h1>
          <h2 className="participant-hook">Be one of the <em>100.</em></h2>

          <div className="participant-destination-block" role="region" aria-label="Potential host destination">
            <div className="dest-icon-wrap" aria-hidden="true">
              <MapPin size={17} strokeWidth={2.1} />
            </div>
            <div className="dest-content">
              <span className="dest-label">Potential host destination</span>
              <div className="dest-value-row">
                <span className="dest-city">Goa or Kochi, India</span>
                <span className="dest-status">
                  <i className="status-dot" aria-hidden="true" />
                  Discussions ongoing
                </span>
              </div>
            </div>
          </div>

          <p className="lead">A rare opportunity to earn Founding Participant recognition at the inaugural Global Creators Summit.</p>
          <p className="route-fee">{home.fee}</p>
          <div className="route-actions"><a className="button" href="#apply">{home.applyLabel}</a></div>

          <ul className="participant-hero-benefits" aria-label="Founding Participant benefits">
            <li>Founding Participant recognition</li>
            <li>Exclusive verified web profile</li>
            <li>Commemorative memento</li>
            <li>Networking opportunities</li>
          </ul>
          <p className="route-note participant-hero-note">{home.micro}</p>
        </div>
        <Trophy className="route-trophy" loading="eager">
          <Atmosphere className="trophy-atmosphere" />
        </Trophy>
      </div>
    </section>
    <aside className="participant-recognition-note" aria-label="Selection and recognition">
      <p className="shell">{home.micro}</p>
    </aside>
    <section className="section participant-attendance" aria-labelledby="participant-attendance-title">
      <div className="participant-attendance-artwork" ref={attendanceArtwork} aria-hidden="true">
        <span className="participant-attendance-pulse" />
      </div>
      <div className="shell">
        <div className="section-intro">
          <h2 id="participant-attendance-title">Why Attend GCS?</h2>
        </div>
        <div className="participant-attendance-layout">
          <p className="participant-attendance-theme">
            <span>Connect. Learn.</span>{' '}
            <span>Collaborate. Grow.</span>
          </p>
          <p className="lead participant-attendance-copy">At this planned three-day international summit, targeting representation from 20+ countries and 2,500+ participants, you can connect with creators and brands worldwide, discover emerging AI technologies, innovative products and next-generation creative tools, explore monetization and collaboration opportunities, gain practical industry insights, and expand your professional network within the evolving global creator economy.</p>
        </div>
      </div>
    </section>
    <section id="benefits" className="section"><div className="shell">
      <SectionIntro id="benefits-title" info={benefits} />
      <RecognitionCards items={benefits.items} />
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