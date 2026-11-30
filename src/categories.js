import steveHarvey from './quotes/steve-harvey.json'
import celebrities from './quotes/celebrities.json'
import tech from './quotes/tech.json'
import theOffice from './quotes/the-office.json'
import memes from './quotes/memes.json'
import { RocketIcon, SmileIcon, StarIcon, TerminalIcon } from './components/icons'
import Mustache from './components/art/Mustache'
import JelloStapler from './components/art/JelloStapler'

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
// A category with `art` gets a drawing as its button instead of a card with an icon.
// On a three-column screen the two drawings sit in the middle column.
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
    art: Mustache,
    load: async () => steveHarvey,
  },
  {
    id: 'celebrities',
    label: 'Celebrities',
    caption: 'Stars, sitcoms and movie classics',
    icon: StarIcon,
    load: async () => celebrities,
  },
  {
    id: 'tech',
    label: 'Tech',
    caption: 'Bugs, estimates and deadlines',
    icon: TerminalIcon,
    load: async () => tech,
  },
  {
    id: 'the-office',
    label: 'The Office',
    caption: 'Management wisdom from Scranton',
    art: JelloStapler,
    load: async () => theOffice,
  },
  {
    id: 'memes',
    label: 'Memes',
    caption: 'Internet classics, some in a work edition',
    icon: SmileIcon,
    load: async () => memes,
  },
]
