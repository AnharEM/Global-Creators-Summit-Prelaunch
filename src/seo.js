import { informationPages, socialUrls } from './informationPages.js'
import shareImage from './assets/summit-social-preview.jpg'

export const siteOrigin = 'https://globalcreatorssummit.com'
const siteName = 'Global Creators Summit'
const homeTitle = siteName + ' - Shaping the Responsible Economy'

const descriptions = {
  '/': 'Global Creators Summit is an international platform connecting creators, brands, technology leaders and industry experts to shape the responsible economy.',
  '/founding-participant': 'Preregister for Global Creators Summit and express your interest in participating in an international gathering of the creator economy.',
  '/faq': 'Find answers to frequently asked questions about Global Creators Summit, participation, registration, programmes and event information.',
  '/contact': 'Connect with Global Creators Summit for general enquiries, partnerships, sponsorships, media opportunities and participation details.',
  '/privacy-policy': 'Learn how Global Creators Summit collects, uses, protects and manages personal information and respects your privacy.',
  '/terms-and-conditions': 'Review the terms and conditions governing the use of the Global Creators Summit website and its services.',
  '/cookie-policy': 'Understand how Global Creators Summit uses cookies and related technologies and how you can manage your preferences.',
  '/accessibility': "Learn about Global Creators Summit's commitment to digital accessibility and an inclusive website experience.",
  '/communication-policy': "Understand Global Creators Summit's communication practices, official correspondence and information sharing policies.",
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

const searchTitleLabels = {
  '/founding-participant': 'Preregister',
  '/faq': 'Frequently Asked Questions',
  '/contact': 'Contact Us',
}

export function pageHead(path) {
  const meta = (name, content) => ['meta', { name, content }]
  const title = text => ['title', {}, text]
  if (!Object.hasOwn(descriptions, path)) {
    return [title('Page not found | ' + siteName), meta('robots', 'noindex')]
  }

  const url = siteOrigin + path
  const image = siteOrigin + shareImage
  const label = pageLabels[path]
  const titleLabel = searchTitleLabels[path] ?? label
  const pageTitle = titleLabel ? titleLabel + ' | ' + siteName : homeTitle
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
    meta('robots', 'index, follow'),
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
