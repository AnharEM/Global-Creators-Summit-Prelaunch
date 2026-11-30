import { trackFormSuccess } from './analytics'

export const formsConnected = import.meta.env.VITE_GCS_FORMS_ENABLED === 'true'
export const requestFailed = 'We couldn’t confirm receipt. Your entries are still here. Contact FollowGCSummit@gmail.com for help before sending again.'

export async function sendForm(form, fields) {
  if (!formsConnected) throw new Error('Form endpoint is unavailable')
  const response = await fetch('/api/forms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ form, fields }),
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw new Error('Form receipt was not confirmed')
  const { status } = await response.json()
  if (status !== 'success' && status !== 'saved_email_failed') {
    throw new Error('Form receipt was not confirmed')
  }
  trackFormSuccess(form)
}
