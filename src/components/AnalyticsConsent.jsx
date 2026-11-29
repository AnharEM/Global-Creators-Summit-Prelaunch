import { useEffect, useRef, useState } from 'react'
import { siteOrigin } from '../seo'

const preferenceKey = 'gcs-analytics-consent'
const containerId = 'GTM-WKNL3NDZ'

export default function AnalyticsConsent({ route }) {
  const [preference, setPreference] = useState(null)
  const [ready, setReady] = useState(false)
  const [editing, setEditing] = useState(false)
  const settings = useRef(null)
  const accept = useRef(null)
  const previousPage = useRef(null)

  useEffect(() => {
    try {
      setPreference(localStorage.getItem(preferenceKey))
    } catch {
      // Visitors can still make a choice for this page.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (editing) accept.current?.focus()
  }, [editing])

  useEffect(() => {
    if (window.location.origin !== siteOrigin || preference !== 'accepted' || route === '/404') return
    const page = siteOrigin + route
    if (previousPage.current === page) return
    window.dataLayer ??= []
    if (!previousPage.current) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://www.googletagmanager.com/gtm.js?id=' + containerId
      document.head.append(script)
    }
    window.dataLayer.push({
      event: 'gcs_page_view',
      page_location: page,
      page_title: document.title,
      page_referrer: previousPage.current ?? '',
    })
    previousPage.current = page
  }, [preference, route])

  function choose(choice) {
    try {
      localStorage.setItem(preferenceKey, choice)
    } catch {
      // Current-page opt-in can still work if preferences cannot be stored.
    }
    if (preference === 'accepted' && choice === 'declined' && previousPage.current) {
      for (const entry of document.cookie.split(';')) {
        const name = entry.trim().split('=')[0]
        if (name === '_ga' || name.startsWith('_ga_')) {
          document.cookie = name + '=; Max-Age=0; Path=/; Secure'
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + window.location.hostname + '; Secure'
        }
      }
      window.location.reload()
      return
    }
    setPreference(choice)
    setEditing(false)
    if (editing) settings.current?.focus()
  }

  if (!ready || window.location.origin !== siteOrigin) return null

  return (
    <>
      <button className="analytics-preferences" ref={settings} type="button" onClick={() => setEditing(true)}>
        Analytics preferences
      </button>
      {(editing || preference === null) && (
        <aside className="analytics-consent" aria-label="Analytics preferences">
          <p>Allow Google Analytics to measure which pages people visit? You can change your choice in the footer.</p>
          <div>
            <button ref={accept} type="button" onClick={() => choose('accepted')}>Allow analytics</button>
            <button type="button" onClick={() => choose('declined')}>Decline analytics</button>
          </div>
        </aside>
      )}
    </>
  )
}
