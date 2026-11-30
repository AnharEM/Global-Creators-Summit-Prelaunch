import { informationPages, socialUrls } from './informationPages.js'
import shareImage from './assets/summit-social-preview.jpg'

export const siteOrigin = 'https://globalcreatorssummit.com'
const siteName = 'Global Creators Summit'
const siteTitle = 'Global Creators Summit 2027'

const descriptions = {
  '/': 'Explore Global Creators Summit 2027, the inaugural international summit on the responsible creator economy, and learn how to become a Founding Participant.',
  '/founding-participant': 'Explore Founding Participant eligibility, selection and recognition at Global Creators Summit 2027. Preview the free pre-registration application.',
  '/faq': 'Find answers about Global Creators Summit 2027, including event plans, Founding Participant eligibility, selection, recognition and pre-registration.',
  '/contact': 'Find official contact channels for Global Creators Summit enquiries about participation, partnerships, media, accessibility and privacy.',
  '/privacy-policy': 'Read how Global Creators Summit handles personal information, including application data, communications and privacy rights.',
  '/terms-and-conditions': 'Read the terms governing use of the Global Creators Summit website, Founding Participant pre-registration and official communications.',
  '/cookie-policy': 'Learn how the Global Creators Summit website uses cookies and local storage, and how you can manage your preferences.',
  '/accessibility': 'Read the Global Creators Summit accessibility statement and find out how to request assistance or report a website accessibility issue.',
  '/communication-policy': 'Find the official Global Creators Summit communication channels, expected response times and guidance for verifying messages.',
}

const socialDescriptions = {
  '/': 'Explore the inaugural Global Creators Summit and learn how to become a Founding Participant.',
  '/founding-participant': 'Check Founding Participant eligibility, see how selection works and preview the free pre-registration application.',
  '/faq': 'Find answers about the summit, Founding Participant eligibility, selection and pre-registration.',
  '/contact': 'Find official contacts for summit participation, partnerships, media, privacy and accessibility enquiries.',
  '/privacy-policy': 'See how Global Creators Summit handles application data, communications and your privacy rights.',
  '/terms-and-conditions': 'Read the terms for using the summit website and pre-registering as a Founding Participant.',
  '/cookie-policy': 'See how the summit website uses cookies and local storage and how to manage your preferences.',
  '/accessibility': 'Learn how to request accessibility assistance or report a website issue to Global Creators Summit.',
  '/communication-policy': 'Find official summit channels, expected response times and guidance on verifying messages.',
}

const pageLabels = {
  '/founding-participant': 'Founding Participant',
  '/faq': 'FAQ',
  ...Object.fromEntries(Object.entries(informationPages).map(([path, page]) => [path, page.title])),
}

export function pageHead(path) {
  const meta = (name, content) => ['meta', { name, content }]
  const title = text => ['title', {}, text]
  if (!Object.hasOwn(descriptions, path)) {
    return [title('Page not found | ' + siteTitle), meta('robots', 'noindex')]
  }

  const url = siteOrigin + path
  const image = siteOrigin + shareImage
  const label = pageLabels[path]
  const pageTitle = label ? label + ' | ' + siteTitle : siteTitle
  const socialDescription = socialDescriptions[path]
  const og = (property, content) => ['meta', { property: 'og:' + property, content }]

  const schema = path === '/'
    ? {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite', '@id': url + '#website', url, name: siteName, alternateName: 'GCS',
          inLanguage: 'en', publisher: { '@id': url + '#organizer' },
        },
        {
          '@type': 'Organization', '@id': url + '#summit', name: siteName, url,
          sameAs: Object.values(socialUrls), parentOrganization: { '@id': url + '#organizer' },
        },
        { '@type': 'Organization', '@id': url + '#organizer', name: 'WellMade Network' },
      ],
    }
    : {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteOrigin + '/' },
        { '@type': 'ListItem', position: 2, name: label, item: url },
      ],
    }

  return [
    title(pageTitle),
    meta('description', descriptions[path]),
    ['link', { rel: 'canonical', href: url }],
    og('type', 'website'),
    og('site_name', siteName),
    og('url', url),
    og('title', pageTitle),
    og('description', socialDescription),
    og('image', image),
    og('image:type', 'image/jpeg'),
    og('image:width', '1200'),
    og('image:height', '630'),
    og('image:alt', 'Concept illustration of a Global Creators Summit billboard'),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', pageTitle),
    meta('twitter:description', socialDescription),
    meta('twitter:image', image),
    meta('twitter:image:alt', 'Concept illustration of a Global Creators Summit billboard'),
    ['script', { type: 'application/ld+json' }, JSON.stringify(schema).replaceAll('<', '\\u003c')],
  ]
}

export function updatePageHead(path) {
  const activeTitle = document.head.querySelector('title[data-seo]')
  if (activeTitle?.dataset.seo === path) return
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  for (const [tag, attributes, content] of pageHead(path)) {
    const node = document.createElement(tag)
    node.dataset.seo = path
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
    if (content) node.textContent = content
    document.head.append(node)
  }
}
