import privacy from '../pages/GCS Privacy Policy.txt?raw'
import terms from '../pages/GCS Terms and Conditions.txt?raw'
import accessibility from '../pages/GCS_Accessibility Statement.txt?raw'
import communication from '../pages/GCS_Communication Policy.txt?raw'
import contact from '../pages/GCS_Contact Page.txt?raw'
import cookies from '../pages/GCS_Cookie Policy.txt?raw'

export const informationPages = {
  '/contact': {title:'Contact', text:contact},
  '/privacy-policy': {title:'Privacy Policy', text:privacy},
  '/terms-and-conditions': {title:'Terms & Conditions', text:terms},
  '/cookie-policy': {title:'Cookie Policy', text:cookies},
  '/accessibility': {title:'Accessibility Statement', text:accessibility},
  '/communication-policy': {title:'Communication Policy', text:communication},
}

export const informationLinks = Object.entries(informationPages).map(([href, page]) => [page.title, href])

export const socialUrls = {
  Instagram:'https://www.instagram.com/followgcsummit/',
  Facebook:'https://www.facebook.com/FollowGCSummit',
  X:'https://x.com/FollowGCSummit',
  LinkedIn:'https://www.linkedin.com/company/followgcsummit/',
  YouTube:'https://www.youtube.com/@FollowGCSummit',
}

export function sourceLines(text) {
  return text.split(/\r\n|[\n\r\u2028\u2029]/).map(line => line.trim())
}

export function policySections(text) {
  const sections = []
  for (const line of sourceLines(text)) {
    const heading = /^(\d+)\.\s+(.+)$/.exec(line)
    if (heading) sections.push({id:'section-' + heading[1], title:line, lines:[]})
    else if (line) sections.at(-1).lines.push(line)
  }
  return sections
}
