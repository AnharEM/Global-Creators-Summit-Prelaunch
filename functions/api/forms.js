const statuses = {
  success: 200,
  saved_email_failed: 200,
  invalid_request: 400,
  rate_limited: 429,
  busy: 503,
  processing_error: 502,
}

function reply(status, code) {
  return Response.json({ status }, { status: code, headers: { 'Cache-Control': 'no-store' } })
}

export async function onRequestPost({ request, env }) {
  const endpoint = (env.GCS_FORMS_WEBHOOK_URL || env.VITE_GCS_FORMS_WEBHOOK_URL || '').trim()
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    return reply('unavailable', 503)
  }
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('Content-Type')?.split(';')[0] !== 'application/json' ||
      Number(request.headers.get('Content-Length')) > 16000) {
    return reply('invalid_request', 400)
  }

  let payload
  try {
    const raw = await request.text()
    if (raw.length > 16000) return reply('invalid_request', 400)
    payload = JSON.parse(raw)
  } catch {
    return reply('invalid_request', 400)
  }
  if (!['participant', 'updates', 'contact'].includes(payload?.form) ||
      !payload.fields || typeof payload.fields !== 'object' || Array.isArray(payload.fields)) {
    return reply('invalid_request', 400)
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ form: payload.form, fields: payload.fields }),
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
