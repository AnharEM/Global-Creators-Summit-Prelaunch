import { nameIssue } from '../../src/formValidation.js'

const statuses = {
  success: 200,
  saved_email_failed: 200,
  invalid_request: 400,
  rate_limited: 429,
  busy: 503,
  unauthorized: 502,
  processing_error: 502,
}

function reply(status, code) {
  return Response.json({ status }, { status: code, headers: { 'Cache-Control': 'no-store' } })
}

export async function onRequestPost({ request, env }) {
  const captchaSecret = env.GCS_RECAPTCHA_SECRET_KEY?.trim()
  const relaySecret = env.GCS_FORMS_RELAY_SECRET?.trim()
  if (!captchaSecret || !relaySecret) return reply('unavailable', 503)

  const endpoint = (env.GCS_FORMS_WEBHOOK_URL || env.VITE_GCS_FORMS_WEBHOOK_URL || '').trim()
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    return reply('unavailable', 503)
  }
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('Content-Type')?.split(';')[0] !== 'application/json' ||
      Number(request.headers.get('Content-Length')) > 22000) {
    return reply('invalid_request', 400)
  }

  let payload
  try {
    const raw = await request.text()
    if (raw.length > 22000) return reply('invalid_request', 400)
    payload = JSON.parse(raw)
  } catch {
    return reply('invalid_request', 400)
  }
  if (!['participant', 'updates', 'contact'].includes(payload?.form) ||
      !payload.fields || typeof payload.fields !== 'object' || Array.isArray(payload.fields)) {
    return reply('invalid_request', 400)
  }

  if ((payload.form === 'updates' && nameIssue(payload.fields.fullName)) ||
      (payload.form === 'participant' && (nameIssue(payload.fields.fullname) ||
        typeof payload.fields.whatsapp !== 'string' || !payload.fields.whatsapp.trim()))) {
    return reply('invalid_request', 400)
  }

  if (typeof payload.token !== 'string' || !payload.token || payload.token.length > 6000) {
    return reply('verification_failed', 403)
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: captchaSecret, response: payload.token }),
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) return reply('verification_unavailable', 503)
    const verdict = await response.json()
    if (verdict?.['error-codes']?.length || verdict?.success !== true ||
        verdict.hostname !== new URL(request.url).hostname ||
        Object.hasOwn(verdict, 'score')) {
      return reply('verification_failed', 403)
    }
  } catch {
    return reply('verification_unavailable', 503)
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ form: payload.form, fields: payload.fields, relaySecret }),
      signal: AbortSignal.timeout(18000),
    })
    if (response.ok) {
      const { status } = await response.json()
      if (Object.hasOwn(statuses, status)) return reply(status, statuses[status])
    }
  } catch {
    // A missing or unreadable response cannot confirm receipt.
  }
  return reply('unconfirmed', 502)
}
