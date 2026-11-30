import { StrictMode, Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App, { currentRoute, pageRoute } from './App'
import './index.css'
import 'lenis/dist/lenis.css'

window.history.scrollRestoration = 'manual'
const navigation = performance.getEntriesByType('navigation')[0]
if (navigation?.type === 'reload' && window.location.pathname === '/' && window.location.hash) {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
}

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <Suspense>
      <App />
    </Suspense>
  </StrictMode>
)

if (root.dataset.prerendered === pageRoute(currentRoute())) hydrateRoot(root, app)
else createRoot(root).render(app)
