import { Select } from 'radix-ui'
import { Check, ChevronDown } from 'lucide-react'
import Earth from './Earth'
import { useState } from 'react'
import { homeReference } from '../homeContent'
import { content } from '../content'
import SectionIntro from './SectionIntro'

export function Scale() {
  const { impact } = content
  const { scale } = homeReference
  return (
    <>
      <section id="scale" className="scale" tabIndex={-1} aria-labelledby="scale-title">
        <div className="shell">
          <h2 className="eyebrow" id="scale-title">{scale.label}</h2>
          <dl className="stats grid grid-cols-2 lg:grid-cols-4">
            {scale.stats.map(([value, label]) => (
              <div key={value}>
                <dt><span className="sr-only">{value}</span><span aria-hidden="true">{value}</span></dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="section impact light" aria-labelledby="impact-title">
        <div className="shell">
          <div className="section-intro impact-intro">
            <h2 id="impact-title">Value Beyond <em><span>the Summit</span></em></h2>
          </div>
          <div className="impact-grid grid md:grid-cols-3">
            {impact.map(([title, description]) => (
              <article key={title}><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function Vision() {
  const { destination, vision } = homeReference
  return (
    <>
      <section className="section light destination-section" aria-labelledby="destination-title">
        <div className="shell destination">
          <SectionIntro info={destination} id="destination-title" />
          <ol className="destination-list">
            {destination.items.map(([title, description], index) => (
              <li key={title}>
                <span>{String(index + 1).padStart(2,'0')}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </li>
            ))}
          </ol>
          {destination.body.map(text => <p className="route-note" key={text}>{text}</p>)}
        </div>
      </section>

      <section id="vision" className="section vision" tabIndex={-1} aria-labelledby="vision-title">
        <div className="shell">
          <div className="vision-heading"><div><SectionIntro info={vision} id="vision-title" />{vision.body.map(text => <p className="route-note" key={text}>{text}</p>)}</div><Earth /></div>
          <ol className="timeline grid md:grid-cols-2">
            {vision.stats.map(([title, description]) => (
              <li key={title}><h3>{title}</h3><p>{description}</p></li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

export function FAQ() {
  const { faq } = homeReference
  const [selected, setSelected] = useState(0)
  return (
    <section id="faq" className="section light" tabIndex={-1} aria-labelledby="faq-title">
      <div className="shell faq-layout">
        <div><SectionIntro info={faq} id="faq-title" />
          <a className="button faq-preview-cta" href="/faq">View All FAQs →</a>
        </div>
        <div className="faq-reader">
          <label htmlFor="faq-question">Choose a question</label>
          <Select.Root value={String(selected)} onValueChange={value => setSelected(Number(value))}>
            <Select.Trigger id="faq-question" className="question-trigger">
              <Select.Value /><Select.Icon><ChevronDown size={20} /></Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content position="popper" sideOffset={6} collisionPadding={12} className="question-menu" data-lenis-prevent>
                <Select.Viewport>
                  {faq.items.map(([question], index) => (
                    <Select.Item key={question} value={String(index)} className="question-option">
                      <Select.ItemText>{question}</Select.ItemText>
                      <Select.ItemIndicator><Check size={18} /></Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
          <div aria-live="polite" aria-atomic="true"><h3>{faq.items[selected][0]}</h3>{faq.items[selected][1].map(text => <p key={text}>{text}</p>)}</div>
        </div>
      </div>
    </section>
  )
}
