// Links for looking people up, and the "Is this a shitty human?" check.
//
// The check gathers evidence from three free sources, straight from the
// browser (both APIs allow this without a key via origin=*):
//   1. Wikidata's "convicted of" records (property P1399)
//   2. The categories Wikipedia files the person under
//      (e.g. "American people convicted of fraud")
//   3. The full text of their English Wikipedia article: section headings
//      and every sentence that mentions arrests, accusations or controversy
//
// It reports what it finds and leaves the judgment to the reader. It can't be
// 100% right: Wikipedia can be incomplete, and a sentence can be about
// someone else in the article.

const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php'
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php'

const RED_FLAG_HEADINGS =
  /controvers|scandal|legal|lawsuit|litigation|arrest|crimin|\bcrimes?\b|convict|allegation|misconduct|accus|abuse|assault|harass|fraud|prison|indict|racis|antisemit|\btrials?\b/i

// Categories that mean a conviction or a prison record
const CONVICTION_CATEGORIES =
  /convicted|criminals|\bprisoners\b(?! of war)|inmates|murderers|fraudsters|sex offenders|perjurers|rapists|embezzlers|tax evaders|money launderers/i

// Other categories worth showing
const RED_FLAG_CATEGORIES =
  /people charged with|indicted|scandals?|controvers|hate speech|domestic violence|sexual (?:abuse|assault|harassment|misconduct)/i

// Words that make a sentence worth showing, most serious first:
// 0 = legal trouble, 1 = accusations, 2 = controversy
const MENTION_TIERS = [
  /\b(convicted|pleaded guilty|pled guilty|found guilty|sentenced to|imprisoned|jailed|incarcerated|indicted|arrested|charged with)\b/i,
  /\b(accused of|accusations?|allegations?|harass(?:ment|ed)|misconduct|assault(?:ed)?|abus(?:e|ed|ive)|fraud(?:ulent)?|brib(?:e|ed|ery)|embezzl\w*|tax evasion|racis[mt]|antisemit\w*|homophob\w*|sexis[mt]|Epstein)\b/i,
  /\b(controvers(?:y|ies)|scandals?|backlash|critici[sz]ed for|apologi[sz]ed|condemned|sued|lawsuits?|resigned (?:after|amid|following)|fired (?:after|for|over))\b/i,
]

// The person was on the receiving end, so the line isn't about them doing wrong
const VICTIM_CONTEXT = /\bvictims? of\b/i

// Starts with "He" or "She", maybe after a short opening like "In 1998, ".
// In a Wikipedia biography that almost always means the person.
const STARTS_WITH_PRONOUN = /^(?:[^,.]{0,60},\s*)?(?:he|she)\b/i

const NAME_SUFFIXES = /^(jr|sr|ii|iii|iv)\.?$/i

// Legal trouble only counts when the person is the one it happened to:
// "Stewart was convicted", "he had been arrested", "she pleaded guilty".
// (Not "Mueller indicted 13 people" or "the burglars who robbed Berra were convicted".)
const LEGAL_PHRASES = String.raw`\b(?:was|were|had been|has been|is|got|been|being)\s+(?:[a-z]+\s+){0,2}?(?:convicted|found guilty|sentenced|imprisoned|jailed|incarcerated|indicted|arrested|charged)\b|\b(?:pleaded|pled) guilty\b|\bserved\s+(?:[a-z]+\s+){0,3}in\s+(?:[a-z]+\s+)?(?:prison|jail)\b`

// Lists and references, not prose about the person
const SKIP_SECTIONS =
  /^(references|notes|citations|sources|bibliography|further reading|external links|see also|works|selected works|filmography|discography|awards|honou?rs|publications)\b/i

// The panel shows the first two and keeps the rest behind "Show more"
const MAX_MENTIONS = 10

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

async function callApi(base, params) {
  const url = new URL(base)
  const query = { format: 'json', formatversion: '2', origin: '*', ...params }
  Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, value))
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url.host} answered ${response.status}`)
  return response.json()
}

// Only exact titles (after redirects) count. We don't fall back to search,
// because search happily returns a different person with the same surname.
async function fetchArticle(title) {
  const data = await callApi(WIKIPEDIA_API, {
    action: 'query',
    prop: 'extracts|pageprops|categories',
    explaintext: '1',
    exsectionformat: 'wiki',
    clshow: '!hidden',
    cllimit: 'max',
    redirects: '1',
    titles: title,
  })
  const page = data.query?.pages?.[0]
  if (!page || page.missing || page.invalid) return null
  if (page.pageprops && 'disambiguation' in page.pageprops) return null
  return {
    title: page.title,
    description: page.pageprops?.['wikibase-shortdesc'] ?? '',
    wikidataId: page.pageprops?.wikibase_item,
    text: page.extract ?? '',
    categories: (page.categories ?? []).map((c) => c.title.replace(/^Category:/, '')),
  }
}

// What Wikidata lists under "convicted of". Optional: if Wikidata is down,
// the rest of the check still works.
async function fetchConvictions(wikidataId) {
  if (!wikidataId) return []
  try {
    const data = await callApi(WIKIDATA_API, {
      action: 'wbgetclaims',
      entity: wikidataId,
      property: 'P1399',
    })
    const ids = (data.claims?.P1399 ?? [])
      .map((claim) => claim.mainsnak?.datavalue?.value?.id)
      .filter(Boolean)
    if (ids.length === 0) return []

    const labels = await callApi(WIKIDATA_API, {
      action: 'wbgetentities',
      ids: ids.join('|'),
      props: 'labels',
      languages: 'en',
    })
    return ids.map((id) => labels.entities?.[id]?.labels?.en?.value ?? id)
  } catch {
    return []
  }
}

// The plain-text article marks headings like "== Legal issues ==".
// The intro has no heading.
function splitSections(text) {
  const sections = [{ heading: null, lines: [] }]
  for (const line of text.split('\n')) {
    const heading = line.match(/^(={2,6})\s*(.*?)\s*\1\s*$/)
    if (heading) {
      sections.push({ heading: heading[2], lines: [] })
    } else if (line.trim()) {
      sections[sections.length - 1].lines.push(line.trim())
    }
  }
  return sections
}

// Cuts a long sentence down to a window around the matched word, and splits
// it so the word can be highlighted.
function highlight(sentence, word, max = 240) {
  let text = sentence
  if (text.length > max) {
    const at = text.indexOf(word)
    const start = Math.max(0, Math.min(at - Math.floor((max - word.length) / 2), text.length - max))
    const end = Math.min(text.length, start + max)
    text = text.slice(start, end)
    if (start > 0) text = `…${text.slice(text.indexOf(' ') + 1)}`
    if (end < sentence.length) text = `${text.slice(0, text.lastIndexOf(' '))}…`
  }
  const at = text.indexOf(word)
  return { before: text.slice(0, at), match: word, after: text.slice(at + word.length) }
}

// "Martin Fowler (software engineer)" -> "Fowler"
function surnameOf(title) {
  const words = title
    .replace(/\s*\(.*\)\s*$/, '')
    .split(/\s+/)
    .filter((word) => !NAME_SUFFIXES.test(word))
  return words[words.length - 1] ?? title
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function findMentions(sections, articleTitle) {
  const name = escapeRegExp(surnameOf(articleTitle))
  const surname = new RegExp(`\\b${name}\\b`)
  // The person (by surname, or "he"/"she"), then a legal phrase, with no
  // other name in between. No i flag on purpose: [^A-Z] must mean "no capitals".
  const legalTrouble = new RegExp(
    `(?:\\b(?:[Hh]e|[Ss]he)\\b|\\b${name}\\b)[^.;A-Z]{0,80}?(?:${LEGAL_PHRASES})`,
  )
  const mentions = []
  for (const section of sections) {
    if (section.heading && SKIP_SECTIONS.test(section.heading)) continue
    const sentences = section.lines.join(' ').split(/(?<=[.!?])\s+(?=[A-Z"“'(])/)
    for (const sentence of sentences) {
      let tier = -1
      if (MENTION_TIERS[0].test(sentence) && legalTrouble.test(sentence)) {
        tier = 0
      } else if (MENTION_TIERS[1].test(sentence)) {
        tier = 1
      } else if (MENTION_TIERS[2].test(sentence)) {
        tier = 2
      }
      if (tier === -1) continue
      const word = sentence.match(MENTION_TIERS[tier])[0]

      // Only lines about the person themselves count.
      const isAboutThem = surname.test(sentence) || STARTS_WITH_PRONOUN.test(sentence)
      if (!isAboutThem || VICTIM_CONTEXT.test(sentence)) continue
      // Skip words inside a title in quotes, like the sketch "Patient Abuse".
      const textBefore = sentence.slice(0, sentence.indexOf(word))
      if (/["“][^"”]*$/.test(textBefore)) continue

      mentions.push({
        tier,
        ...highlight(sentence, word),
        section: section.heading ?? 'Intro',
        url: wikipediaUrl(articleTitle, section.heading),
      })
    }
  }
  // Most serious first; within a tier, keep the article's order.
  return mentions.sort((a, b) => a.tier - b.tier)
}

export async function checkPerson(name, lookupTitle) {
  const article = await fetchArticle(lookupTitle ?? name)
  if (!article) return { verdict: 'unknown' }

  const convictions = await fetchConvictions(article.wikidataId)
  const sections = splitSections(article.text)

  const convictionCategories = article.categories.filter((c) => CONVICTION_CATEGORIES.test(c))
  const otherCategories = article.categories.filter(
    (c) => !CONVICTION_CATEGORIES.test(c) && RED_FLAG_CATEGORIES.test(c),
  )
  const flaggedSections = sections
    .filter((s) => s.heading && RED_FLAG_HEADINGS.test(s.heading))
    .map((s) => ({ heading: s.heading, url: wikipediaUrl(article.title, s.heading) }))
  const mentions = findMentions(sections, article.title)

  // record: convicted, per Wikidata or Wikipedia's categories
  // legal: the article says they were arrested, charged or found guilty
  // controversy: accusations, lawsuits, scandals, apologies
  let verdict = 'clean'
  if (convictions.length > 0 || convictionCategories.length > 0) {
    verdict = 'record'
  } else if (mentions.some((m) => m.tier === 0)) {
    verdict = 'legal'
  } else if (mentions.length > 0 || flaggedSections.length > 0 || otherCategories.length > 0) {
    verdict = 'controversy'
  }

  return {
    verdict,
    title: article.title,
    description: article.description,
    url: wikipediaUrl(article.title),
    convictions,
    categories: [...convictionCategories, ...otherCategories],
    sections: flaggedSections,
    mentions: mentions.slice(0, MAX_MENTIONS),
    moreMentions: Math.max(0, mentions.length - MAX_MENTIONS),
  }
}
