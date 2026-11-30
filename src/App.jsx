import { useRef, useState } from 'react'
import { CATEGORIES } from './categories'
import CategoryButton from './components/CategoryButton'
import ShapedButton from './components/ShapedButton'
import QuoteCard from './components/QuoteCard'
import KertosLogo from './components/KertosLogo'
import './App.css'

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function App() {
  const [activeId, setActiveId] = useState(null)
  const [quote, setQuote] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [spinCount, setSpinCount] = useState(0)

  const pools = useRef({}) // every quote per category, once loaded
  const decks = useRef({}) // quotes not shown yet in this round, per category
  const lastQuote = useRef(null)
  const latestRequest = useRef(0)

  // Deal quotes like cards from a shuffled deck, so nothing repeats until
  // the whole list has been shown.
  const drawQuote = (categoryId, pool) => {
    let deck = decks.current[categoryId]
    if (!deck || deck.length === 0) {
      deck = shuffle(pool)
      // When the deck starts over, don't show the same quote twice in a row.
      const top = deck.length - 1
      if (top > 0 && deck[top] === lastQuote.current) {
        ;[deck[0], deck[top]] = [deck[top], deck[0]]
      }
      decks.current[categoryId] = deck
    }
    return deck.pop()
  }

  const handlePick = async (category) => {
    const request = ++latestRequest.current
    setActiveId(category.id)

    try {
      if (!pools.current[category.id]) {
        setStatus('loading')
        const loaded = await category.load()
        if (loaded.length === 0) throw new Error('No quotes found')
        pools.current[category.id] = loaded
      }
      // Another button was clicked while this one was loading.
      if (request !== latestRequest.current) return

      const next = drawQuote(category.id, pools.current[category.id])
      lastQuote.current = next
      setQuote(next)
      setStatus('ready')
      setSpinCount((count) => count + 1)
    } catch {
      if (request !== latestRequest.current) return
      setStatus('error')
    }
  }

  const activeCategory = CATEGORIES.find((category) => category.id === activeId)

  return (
    <div className="app">
      <header className="topbar">
        <KertosLogo className="topbar-logo" />
      </header>

      <main className="page">
        <h1 className="title">
          Daily <span className="title-highlight">Spin</span>
        </h1>
        <p className="subtitle">Pick a category to get a quote for today's daily.</p>

        <div className="category-grid" role="group" aria-label="Quote categories">
          {CATEGORIES.map((category) => {
            const Button = category.art ? ShapedButton : CategoryButton
            return (
              <Button
                key={category.id}
                category={category}
                isActive={category.id === activeId}
                onClick={() => handlePick(category)}
              />
            )
          })}
        </div>

        <QuoteCard
          status={status}
          quote={quote}
          category={activeCategory}
          spinCount={spinCount}
          onSpinAgain={() => handlePick(activeCategory)}
        />
      </main>

      <footer className="footer">
        Motivation quotes provided by{' '}
        <a href="https://zenquotes.io/" target="_blank" rel="noreferrer">
          ZenQuotes
        </a>
        . The shitty-human check reads{' '}
        <a href="https://en.wikipedia.org/" target="_blank" rel="noreferrer">
          Wikipedia
        </a>
        .
      </footer>

      <svg className="chevron-watermark" viewBox="140 130 1121 500" aria-hidden="true">
        <path d="M140 630H346.631L521.737 380.027L346.631 130H140L315.106 379.973L140 630Z" />
        <path d="M521.734 630H728.365L903.471 380.027L728.365 130H521.734L696.84 379.973L521.734 630Z" />
        <path d="M878.523 630H1085.15L1260.26 380.027L1085.15 130H878.523L1053.63 379.973L878.523 630Z" />
      </svg>
    </div>
  )
}

export default App
