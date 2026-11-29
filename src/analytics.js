import { siteOrigin } from './seo'

const measurementId = 'G-GSBJYHC6TY'
let previousPage = ''

export function trackPageView(route) {
  if (window.location.origin !== siteOrigin || route === '/404') return
  const page = siteOrigin + route
  if (page === previousPage) return

  window.dataLayer ??= []
  function gtag() {
    window.dataLayer.push(arguments)
  }

  if (!previousPage) {
    gtag('js', new Date())
    gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
    document.head.append(script)
  }

  gtag('event', 'page_view', {
    send_to: measurementId,
    page_location: page,
    page_title: document.title,
    page_referrer: previousPage,
  })
  previousPage = page
}
