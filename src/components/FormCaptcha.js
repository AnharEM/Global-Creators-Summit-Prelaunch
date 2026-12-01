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

export function captchaError(message) {
  const error = new Error(message)
  error.name = 'CaptchaError'
  return error
}

export function requestCaptcha() {
  return new Promise((resolve, reject) => {
    const root = document.getElementById('root')
    const previousFocus = document.activeElement
    const wasInert = root.inert
    const overlay = document.createElement('div')
    overlay.className = 'form-captcha-overlay'
    // Google's image challenge is attached to the body, so the panel must stay out of the top layer.
    overlay.innerHTML = `
      <section class="application-confirmation-dialog form-captcha-dialog" role="dialog"
        aria-labelledby="form-captcha-title" aria-describedby="form-captcha-help">
        <h2 id="form-captcha-title">Verify your submission</h2>
        <p id="form-captcha-help">Complete the check to send your form.</p>
        <p role="status">Loading verification…</p>
        <div class="form-captcha-widget"></div>
        <button class="route-secondary" type="button">Cancel</button>
      </section>
    `
    const panel = overlay.firstElementChild
    const cancel = panel.querySelector('button')
    const widget = panel.querySelector('.form-captcha-widget')
    const status = panel.querySelector('[role="status"]')
    root.inert = true
    document.body.append(overlay)
    cancel.focus()

    function finish(error, token) {
      if (!overlay.isConnected) return
      overlay.remove()
      root.inert = wasInert
      if (error) {
        reject(error)
        requestAnimationFrame(() => previousFocus?.focus({ preventScroll: true }))
      } else {
        resolve(token)
      }
    }

    function dismiss() {
      finish(captchaError('Verification cancelled. Your entries are still here.'))
    }

    cancel.addEventListener('click', dismiss)
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismiss()
      }
    })

    function unavailable() {
      finish(captchaError('Verification could not load. Your entries are still here. Please try again.'))
    }

    loadRecaptcha().then(api => {
      if (!overlay.isConnected) return
      const size = widget.clientWidth < 304 ? 'compact' : 'normal'
      widget.dataset.size = size
      api.render(widget, {
        sitekey: siteKey,
        theme: 'dark',
        size,
        callback: token => finish(undefined, token),
        'expired-callback': () => {
          status.hidden = false
          status.textContent = 'Verification expired. Complete the check again.'
        },
        'error-callback': unavailable,
      })
      status.hidden = true
    }).catch(unavailable)
  })
}
