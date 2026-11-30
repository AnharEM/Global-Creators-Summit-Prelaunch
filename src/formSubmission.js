import { trackFormSuccess } from './analytics'

export const formsConnected = import.meta.env.VITE_GCS_FORMS_ENABLED === 'true'
export const requestFailed = 'We couldn’t confirm receipt. Your entries are still here. Contact FollowGCSummit@gmail.com for help before sending again.'

export function formFailureMessage(error) {
  return error?.name === 'CaptchaError' ? error.message : requestFailed
}

function captchaError(message) {
  const error = new Error(message)
  error.name = 'CaptchaError'
  return error
}

export async function sendForm(form, fields, element) {
  if (!formsConnected) throw new Error('Form endpoint is unavailable')
  const widget = element.querySelector('[data-captcha-widget]')
  const api = window.grecaptcha
  const id = Number(widget?.dataset.captchaWidget)
  const token = widget && api?.getResponse(id)
  if (!token) throw captchaError('Complete the “I’m not a robot” check, then submit again.')
  try {
    const response = await fetch('/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form, fields, token }),
      signal: AbortSignal.timeout(27000),
    })
    if (response.status === 403) throw captchaError('Verification expired or was rejected. Complete the check again to submit.')
    if (!response.ok) throw new Error('Form receipt was not confirmed')
    const { status } = await response.json()
    if (status !== 'success' && status !== 'saved_email_failed') {
      throw new Error('Form receipt was not confirmed')
    }
    trackFormSuccess(form)
  } finally {
    if (widget.isConnected) api.reset(id)
  }
}
