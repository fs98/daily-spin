import steveHarvey from './quotes/steve-harvey.json'
import celebrities from './quotes/celebrities.json'
import tech from './quotes/tech.json'
import theOffice from './quotes/the-office.json'
import memes from './quotes/memes.json'
import { RocketIcon, SmileIcon, StarIcon, TerminalIcon } from './components/icons'
import Mustache from './components/art/Mustache'
import Bobblehead from './components/art/Bobblehead'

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

// The buttons on the page, in order. The hand-picked lists live in src/quotes/.
// A category with `art` shows a small animated drawing instead of a line icon.

export const CATEGORIES = [
  {
    id: 'motivation',
    label: 'Motivation',
    icon: RocketIcon,
    load: loadZenQuotes,
  },
  {
    id: 'steve-harvey',
    label: 'Steve Harvey',
    art: Mustache,
    load: async () => steveHarvey,
  },
  {
    id: 'celebrities',
    label: 'Celebrities',
    icon: StarIcon,
    load: async () => celebrities,
  },
  {
    id: 'tech',
    label: 'Tech',
    icon: TerminalIcon,
    load: async () => tech,
  },
  {
    id: 'the-office',
    label: 'The Office',
    art: Bobblehead,
    load: async () => theOffice,
  },
  {
    id: 'memes',
    label: 'Memes',
    icon: SmileIcon,
    load: async () => memes,
  },
]
