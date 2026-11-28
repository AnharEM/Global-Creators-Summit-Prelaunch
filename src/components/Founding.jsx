import { homeReference } from '../referenceContent'
import { content } from '../content'
import Trophy from './Trophy'
import InterestForm from './InterestForm'
import SectionIntro from './SectionIntro'

export default function Founding() {
  const { founding } = content

  return (
    <section id="founding" className="section founding" tabIndex={-1} aria-labelledby="founding-title">
      <div className="shell">
        <div className="split founding-split" data-reveal>
          <div>
            <SectionIntro info={homeReference.founding} id="founding-title" />
            <p className="route-fee">{homeReference.founding.fee}</p>
            <div className="route-actions">
              <a className="button" href="/founding-participant">{homeReference.founding.links[0]}</a>
              <a className="route-secondary" href="/founding-participant#selection">{homeReference.founding.links[1]}</a>
            </div>
            <p className="route-note">{homeReference.founding.micro}</p>
            <ul className="benefits">
              {founding.benefits.map((benefit) => (
                <li key={benefit}><span aria-hidden="true">{benefit[0]}</span>{benefit.slice(1)}</li>
              ))}
            </ul>
          </div>
          <Trophy />
        </div>
        <InterestForm />
      </div>
    </section>
  )
}
