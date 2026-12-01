import { siteOrigin } from './seo'

const recordingPaths = new Set([
  '/',
  '/contact',
  '/founding-participant',
  '/faq',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
  '/accessibility',
  '/communication-policy',
])

export function isClarityPage({ origin, pathname, search }) {
  return origin === siteOrigin && !search && recordingPaths.has(pathname.replace(/\/$/, '') || '/')
}

export function startClarity() {
  if (!isClarityPage(window.location) || window.clarity) return

  window.clarity = function () {
    (window.clarity.q ??= []).push(arguments)
  }
  window.clarity('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' })

  const script = document.createElement('script')
  script.async = true
  script.fetchPriority = 'low'
  script.src = 'https://www.clarity.ms/tag/zlddx9d94t'
  document.head.append(script)
}
