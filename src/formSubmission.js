import { trackFormSuccess } from './analytics'
import { captchaError, requestCaptcha } from './components/FormCaptcha'

export const formsConnected = import.meta.env.VITE_GCS_FORMS_ENABLED === 'true'
export const requestFailed = 'We couldn’t confirm receipt. Your entries are still here. Contact Mail@GlobalCreatorsSummit.com for help before sending again.'

export function formFailureMessage(error) {
  return error?.name === 'CaptchaError' ? error.message : requestFailed
}

export async function sendForm(form, fields) {
  if (!formsConnected) throw new Error('Form endpoint is unavailable')
  const token = await requestCaptcha()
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
}
