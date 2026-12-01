import { siteOrigin } from './seo'

const measurementId = 'G-GSBJYHC6TY'
let previousPage = ''

function gtag() {
  window.dataLayer.push(arguments)
}

function loadAnalytics() {
  const script = document.createElement('script')
  script.async = true
  script.fetchPriority = 'low'
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
  document.head.append(script)
}

export function trackFormSuccess(formType) {
  if (window.location.origin !== siteOrigin || !previousPage || !Array.isArray(window.dataLayer)) return
  gtag('event', 'gcs_form_success', {
    send_to: measurementId,
    form_type: formType,
    page_location: previousPage,
    page_referrer: '',
  })
}

export function trackPageView(route) {
  if (window.location.origin !== siteOrigin || route === '/404') return
  const page = siteOrigin + route
  if (page === previousPage) return

  window.dataLayer ??= []

  if (!previousPage) {
    gtag('js', new Date())
    gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    // Queue events immediately and let the page finish loading before fetching the tag.
    if (document.readyState === 'complete') loadAnalytics()
    else window.addEventListener('load', loadAnalytics, { once: true })
  }

  gtag('event', 'page_view', {
    send_to: measurementId,
    page_location: page,
    page_title: document.title,
    page_referrer: previousPage,
  })
  previousPage = page
}
