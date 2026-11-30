import { trackFormSuccess } from './analytics'

export const formsConnected = import.meta.env.VITE_GCS_FORMS_ENABLED === 'true'
export const requestFailed = 'We couldn’t confirm receipt. Your entries are still here. Contact FollowGCSummit@gmail.com for help before sending again.'

const siteKey = import.meta.env.VITE_GCS_RECAPTCHA_SITE_KEY?.trim()
let recaptchaScript

function loadRecaptcha() {
  if (!siteKey) return Promise.reject(new Error('reCAPTCHA is not configured'))
  recaptchaScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(siteKey)
    function finish(error) {
      clearTimeout(timer)
      if (error) {
        script.remove()
        reject(error)
      } else resolve(window.grecaptcha)
    }
    const timer = setTimeout(() => finish(new Error('reCAPTCHA load timed out')), 8000)
    script.onload = () => finish(window.grecaptcha ? undefined : new Error('reCAPTCHA unavailable'))
    script.onerror = () => finish(new Error('reCAPTCHA load failed'))
    document.head.append(script)
  }).catch(error => {
    recaptchaScript = undefined
    throw error
  })
  return recaptchaScript
}

async function recaptchaToken(action) {
  const api = await loadRecaptcha()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('reCAPTCHA timed out')), 8000)
    api.ready(async () => {
      try {
        resolve(await api.execute(siteKey, { action }))
      } catch (error) {
        reject(error)
      } finally {
        clearTimeout(timer)
      }
    })
  })
}

export async function sendForm(form, fields) {
  if (!formsConnected) throw new Error('Form endpoint is unavailable')
  const token = await recaptchaToken(form)
  const response = await fetch('/api/forms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ form, fields, token }),
    signal: AbortSignal.timeout(27000),
  })
  if (!response.ok) throw new Error('Form receipt was not confirmed')
  const { status } = await response.json()
  if (status !== 'success' && status !== 'saved_email_failed') {
    throw new Error('Form receipt was not confirmed')
  }
  trackFormSuccess(form)
}
