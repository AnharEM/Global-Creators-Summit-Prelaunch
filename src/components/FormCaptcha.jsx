import { useEffect, useRef, useState } from 'react'

const siteKey = import.meta.env.VITE_GCS_RECAPTCHA_SITE_KEY?.trim()
let recaptchaScript

function loadRecaptcha() {
  if (!siteKey) return Promise.reject(new Error('reCAPTCHA is not configured'))
  recaptchaScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://www.google.com/recaptcha/api.js?onload=gcsRecaptchaReady&render=explicit'
    function finish(error) {
      clearTimeout(timer)
      delete window.gcsRecaptchaReady
      if (error) {
        script.remove()
        reject(error)
      } else resolve(window.grecaptcha)
    }
    const timer = setTimeout(() => finish(new Error('reCAPTCHA load timed out')), 8000)
    window.gcsRecaptchaReady = () => finish(window.grecaptcha?.render ? undefined : new Error('reCAPTCHA unavailable'))
    script.onerror = () => finish(new Error('reCAPTCHA load failed'))
    document.head.append(script)
  }).catch(error => {
    recaptchaScript = undefined
    throw error
  })
  return recaptchaScript
}

export default function FormCaptcha() {
  const container = useRef(null)
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = container.current
    let active = true
    loadRecaptcha().then(api => {
      if (!active) return
      element.dataset.captchaWidget = api.render(element, {
        sitekey: siteKey,
        theme: 'dark',
        size: element.clientWidth < 304 ? 'compact' : 'normal',
        'error-callback': () => { if (active) setFailed(true) },
      })
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [attempt])

  return (
    <div className="form-captcha">
      <div ref={container} key={attempt} />
      {failed && <p role="status">Verification could not load. <button type="button" onClick={() => {
        setFailed(false)
        setAttempt(previous => previous + 1)
      }}>Try loading it again</button>.</p>}
    </div>
  )
}
