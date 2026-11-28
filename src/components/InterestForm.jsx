import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { content } from '../content'

const { form } = content
const fields = [
  ['fullName', 'name', true], ['email', 'email', true],
  ['country', 'country-name', true], ['role', undefined, true],
  ['interest', undefined, false], ['profile', 'url', false],
]
const missing = {
  fullName: 'Enter your full name.', email: 'Enter your email address.',
  country: 'Enter your country.', role: 'Choose how you are joining.',
}

function issue(field) {
  if (field.required && !field.value.trim()) return missing[field.name]
  if (field.validity.typeMismatch || (field.type === 'url' && field.value && !/^https?:\/\//i.test(field.value))) {
    return field.type === 'email' ? 'Use an email address such as name@example.com.' : 'Enter a complete profile URL, including https://.'
  }
  return ''
}

export default function InterestForm() {
  const [status, setStatus] = useState('idle')
  const [errors, setErrors] = useState({})
  const timer = useRef(null)
  const pending = status === 'pending'
  useEffect(() => () => clearTimeout(timer.current), [])

  function validateField(event) {
    const field = event.target
    setErrors(current => ({ ...current, [field.name]: issue(field) }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (status !== 'idle') return
    const problems = {}
    const controls = event.currentTarget.querySelectorAll('input, select')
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
    setStatus('pending')
    timer.current = setTimeout(() => setStatus('complete'), 250)
  }

  return (
    <form noValidate id="reserve" className="interest-form" aria-labelledby="reserve-title" onSubmit={handleSubmit}>
      <div className="reserve-intro">
        <h3 id="reserve-title">{form.label}</h3>
        <p id="reserve-note">{form.note}</p>
      </div>
      <div className="reserve-entry">
        <fieldset className="form-fields" disabled={pending}>
          {form.fields.map(([label, placeholder, type], index) => {
            const [name, autoComplete, required] = fields[index]
            const id = 'reserve-' + name
            const props = {
              id, name, required, autoComplete,
              'aria-invalid': errors[name] ? true : undefined,
              'aria-describedby': errors[name] ? id + '-error' : undefined,
              onBlur: validateField,
              onChange: event => {
                if (errors[name] && !issue(event.target)) setErrors(current => ({...current, [name]: ''}))
                if (status === 'complete') setStatus('idle')
              },
            }
            return (
              <div className="field" key={name}>
                <label htmlFor={id}>{label}{!required && <small>Optional</small>}</label>
                {type === 'select' ? (
                  <div className="reserve-select">
                    <select {...props}>{form.roles.map(role => <option key={role}>{role}</option>)}</select>
                    <ChevronDown size={18} aria-hidden="true" />
                  </div>
                ) : <input {...props} type={type} placeholder={placeholder} maxLength={type === 'url' ? 2048 : 254} />}
                {errors[name] && <p className="field-error" id={id + '-error'}>{errors[name]}</p>}
              </div>
            )
          })}
        </fieldset>
        <div className="form-actions">
          <button type="submit" className="button" disabled={status !== 'idle'} aria-describedby="reserve-note">
            {pending ? 'Processing…' : form.submit}
          </button>
        </div>
        <p className="form-status" role="status">
          {pending && 'Checking your details…'}
          {status === 'complete' && <>Your details passed validation. {form.preview}</>}
        </p>
      </div>
    </form>
  )
}
