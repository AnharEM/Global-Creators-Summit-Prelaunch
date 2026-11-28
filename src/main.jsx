import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

window.history.scrollRestoration = 'manual'
const navigation = performance.getEntriesByType('navigation')[0]
if (navigation?.type === 'reload' && window.location.pathname === '/' && window.location.hash) {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
