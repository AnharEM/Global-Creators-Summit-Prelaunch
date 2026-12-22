import { countries } from '../countries'
import { emailIssue, nameIssue } from '../formValidation'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import FormConfirmation from './FormConfirmation'
import { applicationSteps, participantReference } from '../participantContent'

import { formsConnected, formFailureMessage, sendForm } from '../formSubmission'

const progressLabels = ['Personal profile', 'Creator profile', 'Final application']
const autocomplete = { fullname:'name', country:'country-name', city:'address-level2', email:'email', whatsapp:'tel' }
const disciplinedOptions = ['Video & Film','Art & Design','Music & Sound','Writing & Podcasts','Business of Creating','Social & Short Video','AI & New Tech','Gaming & Interactive Media','Other']

function fieldIssue(field) {
  const value = field.value.trim()
  if (field.id === 'fullname') return nameIssue(field.value)
  if (field.type === 'email') return emailIssue(field)
  if (field.id === 'whatsapp' && !value) return 'Enter your WhatsApp number with its country code.'
  if (field.validity.valueMissing || (field.required && !value)) {
    if (field.type === 'checkbox') return 'Confirm this declaration to continue.'
    return field.tagName === 'SELECT' ? 'Select an option to continue.' : 'Complete this field to continue.'
  }
  if (field.type === 'url' && value && (field.validity.typeMismatch || !/^https?:\/\//i.test(value))) {
    return 'Enter the full public URL, including https://.'
  }
  if (field.type === 'tel' && value && !/^\+[1-9]\d{6,14}$/.test(value.replace(/[\s().-]/g, ''))) {
    return 'Include the country code, for example +44 7700 900123.'
  }
  return ''
}

export default function ParticipantForm() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [previewComplete, setPreviewComplete] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const current = applicationSteps[step]

  function move(index) {
    setErrors({})
    setStep(index)
    requestAnimationFrame(() => {
      const legend = document.getElementById('application-legend')
      legend?.focus({preventScroll:true})
      legend?.scrollIntoView({block:'start', behavior:'instant'})
    })
  }

  async function submit(event) {
    event.preventDefault()
    if (sending) return
    setStatus('')
    const problems = {}
    for (const field of event.currentTarget.querySelectorAll('input,select,textarea')) {
      const issue = fieldIssue(field)
      if (issue) problems[field.id] = issue
    }
    if (step === 0 && (values.greetings || values.birthDay || values.birthMonth)) {
      const month = applicationSteps[0].groups.find(group => group.controls.some(control => control.id === 'birthMonth')).controls[1].options.indexOf(values.birthMonth)
      if (!values.birthDay || !values.birthMonth) {
        problems[values.birthDay ? 'birthMonth' : 'birthDay'] = 'Choose both a day and a month.'
      } else if (Number(values.birthDay) > new Date(2024, month, 0).getDate()) {
        problems.birthDay = 'Choose a valid day for this month.'
      }
    }
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) {
      document.getElementById(first)?.focus()
    } else if (step < applicationSteps.length - 1) {
      move(step + 1)
    } else {
      if (formsConnected) {
        setSending(true)
        try {
          await sendForm('participant', values)
        } catch (error) {
          setStatus(formFailureMessage(error))
          return
        } finally {
          setSending(false)
        }
      }
      setValues({})
      if (formsConnected) {
        setStep(0)
        setConfirmed(true)
      } else {
        setPreviewComplete(true)
        requestAnimationFrame(() => document.getElementById('application-confirmation')?.focus())
      }
    }
  }

  function renderControl(control, group) {
    const { id, type, required } = control
    const error = errors[id]
    const value = values[id] ?? ''
    const options = id === 'country' ? [control.placeholder, ...countries]
      : id === 'category' ? [control.options[0], ...disciplinedOptions] : control.options
    const props = {
      id, required, autoComplete: autocomplete[id] || 'off',
      'aria-label': id === 'birthDay' ? 'Day' : id === 'birthMonth' ? 'Month' : undefined,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': [group.help && group.controls[0].id + '-help', error && id + '-error', control.maxLength && id + '-count'].filter(Boolean).join(' ') || undefined,
      onBlur: event => {
        const issue = fieldIssue(event.currentTarget)
        setErrors(previous => ({...previous, [id]:issue}))
      },
      onChange: event => {
        const next = type === 'checkbox' ? event.target.checked : event.target.value
        setValues(previous => ({...previous, [id]:next}))
        setErrors(previous => ({...previous, [id]:undefined}))
      },
    }
    return <div className="application-control" key={id}>
      {type === 'select' ? <div className="reserve-select"><select {...props} value={value}>{options.map((label, index) => <option key={label} value={index ? label : ''}>{label}</option>)}</select><ChevronDown size={18} aria-hidden="true" /></div>
        : type === 'textarea' ? <textarea {...props} value={value} rows={4} maxLength={control.maxLength} placeholder={control.placeholder} />
        : type === 'checkbox' ? <label className="application-check" htmlFor={id}><input {...props} type={type} checked={Boolean(value)} /> <span>{group.label}</span></label>
        : <input {...props} type={type} value={value} placeholder={control.placeholder} maxLength={type === 'url' ? 2048 : type === 'tel' ? 64 : 254} />}
      {control.maxLength && <small className="application-count" id={id + '-count'}>{value.length} / {control.maxLength}</small>}
      {error && <p id={id + '-error'} className="field-error">{error}</p>}
    </div>
  }

  return <section id="apply" className="section" aria-labelledby="apply-title">
    <div className="shell">
      <div className="interest-form application-card">
        <div className="reserve-intro">
          <h3 id="apply-title" tabIndex={-1}>{participantReference.apply.title}</h3>
          <p>{participantReference.apply.lead}</p>
        </div>
        <div className="reserve-entry">
        <ol className="application-progress" aria-label="Application progress">
          {progressLabels.map((label, index) => <li key={label} data-reached={index <= step} aria-current={index === step && !previewComplete ? 'step' : undefined}>
            <span>0{index + 1}</span> {label}
          </li>)}
        </ol>
        {previewComplete ? (
          <p role="status" tabIndex={-1} id="application-confirmation" className="preview-notice">Preview complete. Live registration is unavailable.</p>
        ) : (
          <form noValidate autoComplete="off" onSubmit={submit} data-clarity-mask="true">
            <fieldset key={step} className="application-step" disabled={sending}>
              <legend id="application-legend" tabIndex={-1}>{current.title}</legend>
              <p>{current.lead}</p>
              <div className="application-fields">
                {current.groups.map(group => {
                  const first = group.controls[0]
                  const controls = group.controls.map(control => renderControl(control, group))
                  if (group.controls.length > 1) return <fieldset className="application-field" key={first.id}>
                    <legend>{group.label}</legend>
                    <div className="birthday-fields">{controls}</div>
                    <small id={first.id + '-help'}>{group.help}</small>
                  </fieldset>
                  if (first.id === 'accuracy') return <fieldset key={first.id} className="application-declarations">
                    <legend>Declarations</legend>
                    {controls}
                    {renderControl(current.groups.find(entry => entry.controls[0].id === 'ack').controls[0], current.groups.find(entry => entry.controls[0].id === 'ack'))}
                  </fieldset>
                  if (first.id === 'ack') return null
                  return <div className="application-field" key={first.id} data-wide={first.type === 'checkbox' || first.type === 'textarea'} data-control={first.type}>
                    {first.type !== 'checkbox' && <label htmlFor={first.id}>{group.label}</label>}
                    {controls}
                    {group.help && <small id={first.id + '-help'}>{group.help}</small>}
                  </div>
                })}
              </div>
            </fieldset>
            <div className="route-actions">
              {step > 0 && <button className="route-secondary" type="button" disabled={sending} onClick={() => move(step - 1)}>Back</button>}
              <button className="button" type="submit" disabled={sending}>{sending ? 'Sending…' : step < applicationSteps.length - 1 ? 'Continue →' : formsConnected ? 'Submit application' : 'Preview application'}</button>
            </div>
            <p className="form-status" role="status">{status}</p>
          </form>
        )}
        {confirmed && <FormConfirmation message="Your Founding Participant application has been received."
          onClose={() => {
            setConfirmed(false)
            document.getElementById('application-legend')?.focus()
          }} />}
        </div>
      </div>
    </div>
  </section>
}
