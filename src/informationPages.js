export const informationPages = {
  '/contact': {title:'Contact', source:'/pages/GCS_Contact Page.txt'},
  '/privacy-policy': {title:'Privacy Policy', source:'/pages/GCS Privacy Policy.txt'},
  '/terms-and-conditions': {title:'Terms & Conditions', source:'/pages/GCS Terms and Conditions.txt'},
  '/cookie-policy': {title:'Cookie Policy', source:'/pages/GCS_Cookie Policy.txt'},
  '/accessibility': {title:'Accessibility Statement', source:'/pages/GCS_Accessibility Statement.txt'},
  '/communication-policy': {title:'Communication Policy', source:'/pages/GCS_Communication Policy.txt'},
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
