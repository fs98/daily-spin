// Links for looking people up, and the "Is this a shitty human?" check.
//
// The check reads the person's English Wikipedia article and looks for
// sections about controversies, legal trouble or crimes. It runs in the
// browser: Wikipedia's API allows that without a key (origin=*).

const API = 'https://en.wikipedia.org/w/api.php'

const RED_FLAG_HEADINGS =
  /controvers|scandal|legal|lawsuit|litigation|arrest|crimin|\bcrimes?\b|convict|allegation|misconduct|accus|abuse|assault|harass|fraud|prison|indict|racis|antisemit|\btrials?\b/i

export function wikipediaUrl(title, section) {
  const page = encodeURIComponent(title.replace(/ /g, '_'))
  const anchor = section ? `#${encodeURIComponent(section.replace(/ /g, '_'))}` : ''
  return `https://en.wikipedia.org/wiki/${page}${anchor}`
}

// Opens the article when the name matches one exactly, search results otherwise.
export function wikipediaSearchUrl(name) {
  return `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}`
}

export function googleUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`
}

export function knowYourMemeUrl(query) {
  return `https://knowyourmeme.com/search?q=${encodeURIComponent(query)}`
}

async function callApi(params) {
  const url = new URL(API)
  const query = { format: 'json', formatversion: '2', origin: '*', ...params }
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value))
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Wikipedia answered ${response.status}`)
  return response.json()
}

// Only exact titles (after redirects) count. We don't fall back to search,
// because search happily returns a different person with the same surname.
async function fetchArticle(title) {
  const data = await callApi({
    action: 'query',
    prop: 'extracts|pageprops',
    explaintext: '1',
    exsectionformat: 'wiki',
    redirects: '1',
    titles: title,
  })
  const page = data.query?.pages?.[0]
  if (!page || page.missing || page.invalid) return null
  if (page.pageprops && 'disambiguation' in page.pageprops) return null
  return {
    title: page.title,
    description: page.pageprops?.['wikibase-shortdesc'] ?? '',
    text: page.extract ?? '',
  }
}

function shorten(text, max = 240) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

// The plain-text article marks headings like "== Legal issues ==".
function findRedFlagSections(text) {
  const sections = []
  let current = null
  for (const line of text.split('\n')) {
    const heading = line.match(/^(={2,6})\s*(.*?)\s*\1\s*$/)
    if (heading) {
      current = { heading: heading[2], lines: [] }
      sections.push(current)
    } else if (current && line.trim()) {
      current.lines.push(line.trim())
    }
  }

  return sections
    .map((section, i) => ({
      heading: section.heading,
      // A heading with only subsections under it borrows the next section's text.
      text: section.lines.join(' ') || sections[i + 1]?.lines.join(' ') || '',
    }))
    .filter((section) => RED_FLAG_HEADINGS.test(section.heading))
}

export async function checkPerson(name, lookupTitle) {
  const article = await fetchArticle(lookupTitle ?? name)
  if (!article) return { verdict: 'unknown' }

  const flags = findRedFlagSections(article.text)
    .slice(0, 3)
    .map((section) => ({
      heading: section.heading,
      excerpt: shorten(section.text),
      url: wikipediaUrl(article.title, section.heading),
    }))

  return {
    verdict: flags.length > 0 ? 'flagged' : 'clean',
    title: article.title,
    description: article.description,
    url: wikipediaUrl(article.title),
    flags,
  }
}
