import { emailIssue } from '../formValidation'
import FormConfirmation from './FormConfirmation'
import { formsConnected, formFailureMessage, sendForm } from '../formSubmission'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, Mail, Phone, ShieldCheck } from 'lucide-react'
import { socialUrls } from '../informationPages'

const connections = /(\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\+\d{1,3}(?:-\d{2,}){2,})/gi

function LinkedCopy({ text }) {
  return text.split(connections).map((part,index) => {
    if (index % 2 === 0) return part
    const telephone = part.startsWith('+')
    const Icon = telephone ? Phone : Mail
    return <a key={index} className="contact-inline-link" href={telephone ? 'tel:' + part.replaceAll('-','') : 'mailto:' + part}>
      {part}<Icon size={15} aria-hidden="true" />
    </a>
  })
}

function InformationHero({ title, badge, children, current = title }) {
  return <section className="route-hero information-hero">
    <div className="shell">
      <nav className="route-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span aria-current="page">{current}</span></nav>
      <p className="knowledge-label">{badge}</p>
      <h1><em><span>{title}</span></em></h1>
      {children}
    </div>
  </section>
}

export function NotFoundPage() {
  return <div className="dedicated-page information-page">
    <InformationHero title="Page not found" badge="Error 404">
      <div className="contact-intro">
        <p className="lead">The page you’re looking for may have moved or been removed.</p>
        <div><a className="button" href="/">Back to the homepage</a></div>
      </div>
    </InformationHero>
  </div>
}

function PolicyBody({ lines }) {
  const blocks = []
  for (let index = 0; index < lines.length;) {
    const line = lines[index]
    if (line.startsWith('•')) {
      const start = index
      const items = []
      while (lines[index]?.startsWith('•')) items.push(lines[index++])
      blocks.push(<ul key={start} className="policy-list">{items.map(item =>
        <li key={item}><span>{item.slice(0,1)}</span>{' '}<span><LinkedCopy text={item.slice(1).trimStart()} /></span></li>
      )}</ul>)
      continue
    }
    if (line === 'Communication Channel' && lines[index + 1] === 'Standard Response Time') {
      const cells = lines.slice(index,index + 8)
      blocks.push(<table key={index} className="policy-table">
        <thead><tr>{cells.slice(0,2).map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{[2,4,6].map(row => <tr key={row}><th scope="row">{cells[row]}</th><td>{cells[row + 1]}</td></tr>)}</tbody>
      </table>)
      index += cells.length
      continue
    }
    const isHeading = /^\d+\.\d+\s/.test(line) || /^(Essential|Functional|Analytics|Marketing and Advertising|Third-Party) Cookies$/.test(line)
    blocks.push(isHeading ? <h3 key={index}>{line}</h3> : <p key={index}><LinkedCopy text={line} /></p>)
    index++
  }
  return blocks
}

export function PolicyPage({ title, sections }) {
  const disclosure = useRef(null)
  useEffect(() => {
    const desktop = matchMedia('(min-width:1024px)')
    const update = () => { disclosure.current.open = desktop.matches }
    update()
    desktop.addEventListener('change',update)
    return () => desktop.removeEventListener('change',update)
  }, [])
  return <div className="dedicated-page information-page">
    <InformationHero title={title} badge="Official policy" />
    <div className="shell policy-layout">
      <aside className="policy-sidebar">
        <details ref={disclosure} className="policy-disclosure">
          <summary>On this page <ChevronDown aria-hidden="true" size={18} /></summary>
          <nav aria-label="On this page">
            {sections.map(section => <a key={section.id} href={'#' + section.id} onClick={() => {
              if (matchMedia('(max-width:1023px)').matches) disclosure.current.open = false
            }}>{section.title}</a>)}
          </nav>
        </details>
      </aside>
      <div className="policy-sections">
        {sections.map(section => <section key={section.id} id={section.id} className="route-card information-card" tabIndex={-1} aria-labelledby={section.id + '-title'}>
          <h2 id={section.id + '-title'}>{section.title}</h2>
          <PolicyBody lines={section.lines} />
        </section>)}
      </div>
    </div>
  </div>
}

export function ContactPage({ lines }) {
  const emailIndex = lines.indexOf('Email')
  const telephoneIndex = lines.indexOf('Telephone')
  const websiteIndex = lines.indexOf('Official Website')
  const noticeIndex = lines.indexOf('Official Communication Notice')
  const noticeLines = lines.slice(noticeIndex + 1).filter(Boolean)
  const signoffIndex = noticeLines.indexOf('GLOBAL CREATORS SUMMIT')
  const categories = lines.slice(3,emailIndex).map(line => {
    const colon = line.indexOf(':')
    return {title:line.slice(0,colon + 1), copy:line.slice(colon + 2)}
  })
  const [category,setCategory] = useState(categories[0].title)
  const [message,setMessage] = useState('')
  const [status,setStatus] = useState('')
  const [confirmed,setConfirmed] = useState(false)
  const [sending,setSending] = useState(false)
  const [preview,setPreview] = useState(null)
  const [error,setError] = useState(false)
  const [emailError,setEmailError] = useState('')
  const messageField = useRef(null)
  const limit = 3000

  function chooseCategory(title) {
    if (sending) return
    setStatus('')
    setCategory(title)
    setPreview(null)
  }

  async function submitMessage(event) {
    event.preventDefault()
    if (sending) return
    setStatus('')
    const form = event.currentTarget
    const email = form.elements.email
    const replyIssue = email ? emailIssue(email) : ''
    const missingMessage = !message.trim()
    setEmailError(replyIssue)
    setError(missingMessage)
    if (replyIssue || missingMessage) {
      (replyIssue ? email : messageField.current).focus()
      return
    }
    if (!formsConnected) {
      setPreview({category, message})
      return
    }
    setSending(true)
    try {
      await sendForm('contact', { category: category.slice(0, -1), email: email.value, message })
      form.reset()
      setCategory(categories[0].title)
      setMessage('')
      setError(false)
      setConfirmed(true)
    } catch (error) {
      setStatus(formFailureMessage(error))
    } finally {
      setSending(false)
    }
  }

  return <div className="dedicated-page information-page contact-page">
    {confirmed && <FormConfirmation message="Your inquiry has been received."
      onClose={() => setConfirmed(false)} />}
    <InformationHero title={lines[0]} current="Contact" badge="Contact">
      <div className="contact-opening">
        <div className="contact-intro">
          {lines.slice(1,3).map(line => <p key={line} className="lead">{line}</p>)}
          <a className="route-link" href="#enquiry">Submit an Inquiry <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
        <section className="contact-direct" aria-labelledby="contact-direct-title">
          <h2 id="contact-direct-title">Contact us directly</h2>
          {[[Mail,emailIndex,telephoneIndex],[Phone,telephoneIndex,websiteIndex]].map(([Icon,start,end]) =>
            <div className="contact-direct-group" key={start}>
              <Icon size={21} aria-hidden="true" />
              <div>
                <h3>{lines[start]}</h3>
                {lines.slice(start + 1,end).map(line => <p key={line}><LinkedCopy text={line} /></p>)}
              </div>
            </div>)}
        </section>
      </div>
    </InformationHero>
    <div className="shell contact-content">
      <div className="contact-workspace" id="enquiry">
        <section aria-labelledby="contact-categories">
          <h2 id="contact-categories">Enquiry categories</h2>
          <div className="contact-categories">
            {categories.map(({title,copy}) => <button type="button" className="contact-category"
              key={title} aria-pressed={title === category} onClick={() => chooseCategory(title)}>
              <span><strong>{title}</strong>{' '}<span>{copy}</span></span>
              {title === category ? <Check size={19} aria-hidden="true" /> : <ArrowUpRight size={19} aria-hidden="true" />}
            </button>)}
          </div>
        </section>
        <section className="route-card information-card contact-form">
          <h2>{formsConnected ? 'Send an enquiry' : 'Message preview'}</h2>
          {!formsConnected && <p>Online enquiries are unavailable in this preview.</p>}
          <form onSubmit={submitMessage} noValidate data-clarity-mask="true">
            <label htmlFor="contact-category">Enquiry category</label>
            <div className="reserve-select">
              <select id="contact-category" value={category} disabled={sending} onChange={event => chooseCategory(event.target.value)}>
                {categories.map(item => <option key={item.title} value={item.title}>{item.title.slice(0,-1)}</option>)}
              </select>
              <ChevronDown size={18} aria-hidden="true" />
            </div>
            {formsConnected && <>
              <label htmlFor="contact-email">Email address</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={sending}
                aria-invalid={emailError ? true : undefined} aria-describedby={emailError ? 'contact-email-error' : undefined}
                onBlur={event => setEmailError(emailIssue(event.currentTarget))}
                onChange={() => {if (emailError) setEmailError('')}} />
              {emailError && <p id="contact-email-error" className="contact-error">{emailError}</p>}
            </>}
            <label htmlFor="contact-message">Message</label>
            <textarea ref={messageField} id="contact-message" name="message" value={message} disabled={sending} required rows={6} maxLength={limit}
              aria-invalid={error || undefined} aria-describedby={error ? 'contact-error contact-count' : 'contact-count'}
              onBlur={event => setError(!event.currentTarget.value.trim())}
              onChange={event => {setMessage(event.target.value);setPreview(null);if (error) setError(false)}} />
            {error && <p className="contact-error" id="contact-error">Enter a message.</p>}
            <small id="contact-count">{limit - message.length} characters remaining</small>
            <button className="button" type="submit" disabled={sending}>{sending ? 'Sending…' : formsConnected ? 'Send message' : 'Preview message'}</button>
          </form>
          <div role="status">
            {status && <p>{status}</p>}
            {preview && <div className="contact-preview"><strong>{preview.category}</strong><p>{preview.message}</p></div>}
          </div>
        </section>
      </div>
      <section className="contact-aftercare information-card" aria-labelledby="contact-notice-title">
        <div className="contact-notice">
          <div className="contact-notice-heading">
            <span className="contact-notice-icon"><ShieldCheck size={24} aria-hidden="true" /></span>
            <h2 id="contact-notice-title">{lines[noticeIndex]}</h2>
          </div>
          {noticeLines.slice(0,signoffIndex).map(line =>
            <p key={line} className={line.startsWith('Pre-registration') ? 'contact-fee-note' : undefined}>{line}</p>
          )}
        </div>
        <div className="contact-social-panel">
          <h3>{lines[websiteIndex+1]}</h3>
          <p className="contact-handle">{lines[websiteIndex+2]}</p>
          <ul className="contact-socials">
            {lines[websiteIndex+3].split(' | ').map((name,index) =>
              <li key={name}>
                {index > 0 && <span className="sr-only" aria-hidden="true"> | </span>}
                <a href={socialUrls[name]} target="_blank" rel="noopener noreferrer"
                  aria-label={name + ' (opens in a new tab)'}>{name}<ArrowUpRight size={14} aria-hidden="true" /></a>
              </li>
            )}
          </ul>
        </div>
        <div className="contact-signoff">
          {noticeLines.slice(signoffIndex).map((line,index) => {
            if (index === 0) return <strong key={line}>{line}</strong>
            if (line === 'An initiative by WellMade Network.') {
              return <p key={line}>An initiative by <a className="contact-inline-link underline" href="https://wellmadenetwork.com/">WellMade Network</a>.</p>
            }
            return <p key={line}>{line}</p>
          })}
        </div>
      </section>
    </div>
  </div>
}
