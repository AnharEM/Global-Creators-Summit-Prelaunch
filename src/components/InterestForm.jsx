import FormCaptcha from './FormCaptcha'
import FormConfirmation from './FormConfirmation'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { content } from '../content'
import { formsConnected, formFailureMessage, sendForm } from '../formSubmission'

const { form } = content
const fields = [
  ['fullName', 'name'], ['email', 'email'],
  ['country', 'country-name'], ['role'],
]
const missing = {
  fullName: 'Enter your full name.', email: 'Enter your email address.',
  consent: 'Confirm that you agree to receive official updates.',
  country: 'Enter your country.', role: 'Select your category.',
}

function issue(field) {
  if (field.type === 'checkbox' && !field.checked) return missing[field.name]
  if (!field.value.trim()) return missing[field.name]
  if (field.validity.typeMismatch) return 'Use an email address such as name@example.com.'
  return ''
}

export default function InterestForm() {
  const [status, setStatus] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [sending, setSending] = useState(false)
  const [errors, setErrors] = useState({})

  function validateField(event) {
    if (sending || confirmed) return
    const field = event.target
    setErrors(current => ({ ...current, [field.name]: issue(field) }))
  }

  function updateField(event) {
    const field = event.target
    if (errors[field.name]) validateField(event)
    setStatus('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (sending) return
    const element = event.currentTarget
    setStatus('')
    const problems = {}
    const controls = element.querySelectorAll('input, select')
    let firstInvalid
    for (const field of controls) {
      const message = issue(field)
      if (message) {
        problems[field.name] = message
        firstInvalid ??= field
      }
    }
    setErrors(problems)
    if (firstInvalid) {
      firstInvalid.focus()
      return
    }
    if (!formsConnected) {
      setStatus(form.preview)
      return
    }
    const { 'g-recaptcha-response': captchaResponse, ...fields } = Object.fromEntries(new FormData(element))
    setSending(true)
    try {
      await sendForm('updates', { ...fields, consent: fields.consent === 'on' }, element)
      element.reset()
      setConfirmed(true)
    } catch (error) {
      setStatus(formFailureMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <form noValidate id="reserve" className="interest-form subscription-form" aria-labelledby="reserve-title" onSubmit={handleSubmit} data-clarity-mask="true">
      <div className="reserve-intro">
        <h3 id="reserve-title">{form.label}</h3>
        <p id="reserve-note">{form.note}</p>
      </div>
      <div className="reserve-entry">
        <div className="form-fields">
          {form.fields.map(([label, placeholder, type], index) => {
            const [name, autoComplete] = fields[index]
            const id = 'reserve-' + name
            const props = {
              id, name, required: true, autoComplete,
              'aria-invalid': errors[name] ? true : undefined,
              'aria-describedby': errors[name] ? id + '-error' : undefined,
              onBlur: validateField,
              onChange: updateField,
            }
            return (
              <div className="field" key={name}>
                <label htmlFor={id}>{label}</label>
                {type === 'select' ? (
                  <div className="reserve-select">
                    <select {...props} defaultValue=""><option value="" disabled>{placeholder}</option>{form.roles.map(role => <option key={role}>{role}</option>)}</select>
                    <ChevronDown size={18} aria-hidden="true" />
                  </div>
                ) : <input {...props} type={type} placeholder={placeholder} maxLength={254} />}
                {errors[name] && <p className="field-error" id={id + '-error'}>{errors[name]}</p>}
              </div>
            )
          })}
        </div>
        <div className="subscription-consent">
          <input id="reserve-consent" name="consent" type="checkbox" required
            aria-labelledby="reserve-consent-label" aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'reserve-consent-error' : undefined}
            onChange={updateField} />
          <div>
            <p id="reserve-consent-label"><label htmlFor="reserve-consent">I agree to receive official updates and communications from Global Creators Summit, in accordance with its</label> <a href="/privacy-policy">Privacy Policy</a>.</p>
            {errors.consent && <p className="field-error" id="reserve-consent-error">{errors.consent}</p>}
          </div>
        </div>
        {formsConnected && <FormCaptcha />}
        <div className="form-actions">
          <button type="submit" className="button" disabled={sending} aria-describedby="reserve-note">{sending ? 'Sending…' : form.submit}</button>
        </div>
        <p className="subscription-note">You may unsubscribe at any time.</p>
        <p className="form-status" role="status">{status}</p>
      </div>
      <div className="subscription-participant">
        <h4>Interested in becoming a Founding Participant?</h4>
        <p>Please complete our dedicated <a href="/founding-participant#apply">pre-registration form <span aria-hidden="true">↗</span></a> to be considered for this exclusive recognition.</p>
        <p className="subscription-note">Subscribing to updates does not constitute pre-registration, an application for selection or confirmed participation.</p>
      </div>
      {confirmed && <FormConfirmation message="Your subscription request has been received."
        onClose={() => setConfirmed(false)} />}
    </form>
  )
}
