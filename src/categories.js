import steveHarvey from './quotes/steve-harvey.json'
import celebrities from './quotes/celebrities.json'
import tech from './quotes/tech.json'
import { RocketIcon, StarIcon, TerminalIcon } from './components/icons'

// Motivation quotes come from ZenQuotes. A GitHub workflow downloads a fresh
// batch into public/quotes.json every Monday (see .github/workflows/fetch-quotes.yml).
async function loadZenQuotes() {
  const response = await fetch(`${import.meta.env.BASE_URL}quotes.json`)
  if (!response.ok) throw new Error(`Could not load quotes (${response.status})`)
  const data = await response.json()
  if (!Array.isArray(data)) return []
  return (
    data
      // ZenQuotes puts its own notices (like rate-limit warnings) in the list. Skip those.
      .filter((item) => item.q && item.a && item.a !== 'zenquotes.io')
      .map((item) => ({ quote: item.q, author: item.a }))
  )
}

// The buttons on the page, in order. The other three lists live in src/quotes/
// and are edited by hand.
export const CATEGORIES = [
  {
    id: 'motivation',
    label: 'Motivation',
    caption: 'The classics, refreshed every Monday',
    icon: RocketIcon,
    load: loadZenQuotes,
  },
  {
    id: 'steve-harvey',
    label: 'Steve Harvey',
    caption: 'Life advice from the Family Feud host',
    look: 'mustache',
    load: async () => steveHarvey,
  },
  {
    id: 'celebrities',
    label: 'Celebrities',
    caption: 'Funny, doomish and silly',
    icon: StarIcon,
    load: async () => celebrities,
  },
  {
    id: 'tech',
    label: 'Tech',
    caption: 'Bugs, outages and bad predictions',
    icon: TerminalIcon,
    load: async () => tech,
  },
]
