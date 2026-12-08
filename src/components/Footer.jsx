import { ArrowUpRight } from 'lucide-react'
import { shellContent } from '../shellContent'
import logo from '../assets/summit-logo.webp'
import { informationLinks, socialUrls } from '../informationPages'

export default function Footer() {
  const { social, footer } = shellContent
  return (
    <footer className="footer summit-footer">
      <div className="shell">
        <div className="summit-footer-layout">
          <div className="footer-brand-block">
            <a href="/" className="footer-logo">
              <img src={logo} width="1131" height="430" loading="lazy" decoding="async" alt="Global Creators Summit" />
            </a>
            <div className="footer-social-copy">
              <p>{social.label}</p>
              <p className="social-handle">{social.handle}</p>
            </div>
            <ul className="socials" aria-label="Social platforms">
              {social.platforms.map(([platform, path]) => (
                <li key={platform}>
                  <a href={socialUrls[platform]} target="_blank" rel="noopener noreferrer"
                    aria-label={platform + ' (opens in a new tab)'} title={platform}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {path ? <path fill="currentColor" d={path} /> : (
                        <g fill="none" stroke="currentColor" strokeWidth="1.7">
                          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
                          <circle cx="12" cy="12" r="4.1" />
                          <circle cx="17.5" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
                        </g>
                      )}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-labelledby="footer-information">
            <h2 id="footer-information">Contact &amp; policies</h2>
            <ul className="footer-links">
              {informationLinks.map(([name,href]) => <li key={href}><a href={href}>{name}</a></li>)}
            </ul>
          </nav>
          <div className="footer-launch">
            <h2>{footer.meta[0]}</h2>
            <ul className="footer-meta">{footer.meta.slice(1).map(item => <li key={item}>{item}</li>)}</ul>
            <a className="footer-register" href="/founding-participant">Preregister <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <p className="footer-ownership"><strong>WellMade Network</strong> is the legal owner and parent organisation of the Global Creators Summit (GCS), <span>with registered offices in Sharjah, UAE, and Keralam, India.&#x20;</span></p>
      </div>
    </footer>
  )
}
