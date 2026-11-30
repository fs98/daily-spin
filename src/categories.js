import steveHarvey from './quotes/steve-harvey.json'
import celebrities from './quotes/celebrities.json'
import tech from './quotes/tech.json'
import theOffice from './quotes/the-office.json'
import memes from './quotes/memes.json'
// Animated icons, designed in Claude Design. Each one sits on its own lilac tile.
import Rocket from './components/art/Rocket'
import Mustache from './components/art/Mustache'
import Star from './components/art/Star'
import Terminal from './components/art/Terminal'
import CoffeeMug from './components/art/CoffeeMug'
import LaughingFace from './components/art/LaughingFace'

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
// Each category has an animated icon (`art`) that plays when its button is clicked.

export const CATEGORIES = [
  {
    id: 'motivation',
    label: 'Motivation',
    art: Rocket,
    load: loadZenQuotes,
    // ZenQuotes' free API asks for a credit with a link back to them
    credit: { name: 'ZenQuotes', url: 'https://zenquotes.io/' },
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
    art: Star,
    load: async () => celebrities,
  },
  {
    id: 'tech',
    label: 'Tech',
    art: Terminal,
    load: async () => tech,
  },
  {
    id: 'the-office',
    label: 'The Office',
    art: CoffeeMug,
    load: async () => theOffice,
  },
  {
    id: 'memes',
    label: 'Memes',
    art: LaughingFace,
    load: async () => memes,
  },
]
