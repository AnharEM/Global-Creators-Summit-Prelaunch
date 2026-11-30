import { content } from '../content'
import { homeReference } from '../homeContent'
import { BarChart3, Cpu, GraduationCap, Handshake, Landmark, Layers3, Rocket, Sprout, Tag, Users, UsersRound, Video, Waypoints, Zap } from 'lucide-react'
import dayOne from '../assets/programme-spark.webp'
import dayTwo from '../assets/programme-build.webp'
import dayThree from '../assets/programme-share.webp'
import creatorCollage from '../assets/summit-creator-collage.webp'
import EditorialSteps from './EditorialSteps'
import conceptImage from '../assets/concept.jpg'
import creatorImage from '../assets/creator.jpg'
import loungeImage from '../assets/lounge.jpg'
import SectionIntro from './SectionIntro'

import TrackArtwork from './TrackArtwork'
import Atmosphere from './Atmosphere'

const communityIcons = [
  [Video, '#ff53bc'], [Tag, '#ffd167'], [Layers3, '#67e5e8'], [Cpu, '#77dafa'],
  [Rocket, '#c179ff'], [Waypoints, '#6ad7fe'], [BarChart3, '#dc81fd'], [GraduationCap, '#8ca6ff'],
  [UsersRound, '#63dcfe'], [Handshake, '#ad91ff'], [Landmark, '#bd88ff'], [Users, '#fc76df'],
]
const summitPurposes = [
  ['Connect people', UsersRound, '#ff65b5'],
  ['Spark ideas', Zap, '#5bdcff'],
  ['Create opportunities', Layers3, '#b483ff'],
  ['Build a responsible future', Sprout, '#92d77d'],
]

export function Concept() {
  const { about, why, ecosystem, objectives } = homeReference
  return (
    <>
    <section id="concept" className="section light" tabIndex={-1} aria-labelledby="concept-title">
      <div className="shell split">
        <div>
          <SectionIntro info={about} id="concept-title" />
          {about.body.map(text => <p className="route-note" key={text}>{text}</p>)}
        </div>
        <div className="photo concept-photo">
          <img src={conceptImage} width="1536" height="1024" loading="lazy" decoding="async" alt="Concept illustration of Global Creators Summit venue branding" />
        </div>
      </div>
    </section>
    <section id="why" className="section"><div className="shell split">
      <div><SectionIntro info={why} id="why-title" />{why.body.map(text => <p className="route-note" key={text}>{text}</p>)}</div>
      <div><p className="eyebrow">Our core philosophy</p><EditorialSteps items={why.philosophy} /></div>
    </div></section>
    <section id="ecosystem" className="section creator-community">
      <div className="shell">
        <section className="reference-gathering" aria-labelledby="gathering-title">
          <div className="gathering-photo">
            <img src={creatorCollage} width="1440" height="970" alt="A filmmaker, a musician and two creators collaborating" loading="lazy" decoding="async" />
          </div>
          <div>
            <SectionIntro id="gathering-title" info={{label:'What is Global Creators Summit?', title:'A global gathering for the creator economy.', accent:'creator economy.',
              lead:'Global Creators Summit brings together the communities shaping the creator economy, from individual creators to brands, platforms, investors, and policy leaders.'}} />
            <ul className="concept-purpose">
              {summitPurposes.map(([label, Icon, color]) =>
                <li key={label}>
                  <Icon className="summit-purpose-icon" style={{color}} strokeWidth={1.8} aria-hidden="true" />
                  <span>{label}</span>
                </li>)}
            </ul>
          </div>
        </section>
        <div className="community-layout">
          <SectionIntro info={ecosystem} id="ecosystem-title" />
          <div className="reference-grid community-grid">
            {ecosystem.items.map(([label,description],index) => {
              const [Icon, color] = communityIcons[index]
              return <details className="community-entry" key={label} style={{'--community-accent': color}} data-spotlight>
                <summary><Icon className="community-icon" aria-hidden="true" strokeWidth={1.6} /><span>{label}</span></summary>
                <p>{description}</p>
              </details>
            })}
          </div>
        </div>
      </div>
    </section>
    <section id="objectives" className="section"><div className="shell editorial-layout">
      <div className="objective-intro"><SectionIntro info={objectives} id="objectives-title" /><Atmosphere /></div>
      <EditorialSteps items={objectives.items} />
    </div></section>
    </>
  )
}

export function Programme() {
  const { tracks } = content
  const { plan } = homeReference
  const dayVisuals = [
    [dayOne, 'A speaker addresses a seated audience from a blue-lit stage.'],
    [dayTwo, 'Four creators review a tablet beside a video camera in a studio.'],
    [dayThree, 'A presenter raises a trophy as the audience applauds.'],
  ]
  return (
    <>
      <section id="plan" className="section programme light" tabIndex={-1} aria-labelledby="plan-title">
        <div className="shell programme-layout">
          <SectionIntro info={{...plan, title:'Three Days. Endless Ideas.', accent:'Endless Ideas.'}} id="plan-title" />
          <ol className="days programme-days">
            {plan.items.map(([heading, description], index) => {
              const [day, title] = heading.split(' · ')
              const [image, alt] = dayVisuals[index]
              return <li key={heading} className="programme-photo-day">
                <div className="programme-photo"><img src={image} width="840" height="630" loading="lazy" decoding="async" alt={alt} /></div>
                <div className="programme-caption">
                  <p className="programme-day-label">{day}</p>
                  <div><h3>{title}</h3><p>{description}</p></div>
                </div>
              </li>
            })}
          </ol>
        </div>
      </section>

      <section id="tracks" className="section tracks-section" tabIndex={-1} aria-labelledby="tracks-title">
        <div className="shell tracks-split">
          <SectionIntro info={homeReference.tracks} id="tracks-title" />
          <ul className="passion-grid">
            {tracks.items.map(({ kind, label }) => (
              <li key={kind}>
                <TrackArtwork kind={kind} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <div className="photo portrait section-photo">
            <img src={creatorImage} width="1122" height="1402" loading="lazy" decoding="async"
              alt="Creator wearing Global Creators Summit apparel" />
          </div>
        </div>
      </section>
    </>
  )
}

export function Experience() {
  const { media } = content
  const { experience, partners } = homeReference
  return (
    <>
      <section className="section media" aria-labelledby="media-title">
        <div className="shell split">
          <div className="media-copy">
            <SectionIntro info={media} id="media-title" />
            <p>{media.body}</p>
          </div>
          <div className="media-panel">
            <p className="live">{media.live}</p>
            <ul>
              {media.items.map(([title, description]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="experience" className="section experience light" tabIndex={-1} aria-labelledby="experience-title">
        <div className="experience-feature">
          <div className="photo lounge section-photo">
            <img src={loungeImage} width="1536" height="1024" loading="lazy" decoding="async"
              alt="Global Creators Summit entry lounge concept" />
          </div>
          <div className="shell venue-story">
            <div className="venue-copy"><SectionIntro info={experience} id="experience-title" /></div>
          </div>
        </div>
        <div className="shell experience-pillars">
          <p className="eyebrow pillars-label">6 Pillars</p>
          <dl className="venue-details">
            {experience.items.map(([title, description]) => (
              <div key={title}><dt>{title}</dt><dd>{description}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <section id="partners" className="section"><div className="shell">
        <SectionIntro info={partners} id="partners-title" />
        <EditorialSteps items={partners.items} />
        <p className="route-note">{partners.note}</p>
        <a className="route-secondary" href="/contact">Let's Connect</a>
      </div></section>
    </>
  )
}
