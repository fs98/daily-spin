import { Fragment, useState } from 'react'
import {
  checkPerson,
  googleUrl,
  knowYourMemeUrl,
  wikipediaSearchUrl,
  wikipediaUrl,
} from '../lookup'
import './AuthorInfo.css'

// How many evidence lines show before "Show more"
const LINES_SHOWN = 2

// Who said it: a real person (default), a fictional character, a meme,
// or nobody in particular ("The internet", "Unknown").
function getKind(quote) {
  if (quote.kind) return quote.kind
  return /^(unknown|anonymous)$/i.test(quote.author.trim()) ? 'nobody' : 'person'
}

function profileUrl(quote, kind) {
  if (kind === 'meme') return knowYourMemeUrl(quote.lookup ?? quote.author)
  return quote.lookup ? wikipediaUrl(quote.lookup) : wikipediaSearchUrl(quote.author)
}

// "a", "a and b", "a, b and c"
function joinList(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

// The answer is neutral on purpose: it says what the record shows and leaves
// the "shitty human" judgment to the reader.
function verdictText(result) {
  switch (result.verdict) {
    case 'record':
      return {
        title: 'Criminal conviction on record',
        summary:
          result.convictions.length > 0
            ? `Convicted of ${joinList(result.convictions)}, according to Wikidata.`
            : 'Wikipedia files them under a criminal conviction.',
      }
    case 'legal':
      return {
        title: 'Legal trouble mentioned',
        summary: 'Their Wikipedia article says they were arrested, charged or found guilty.',
      }
    case 'controversy':
      return {
        title: 'Some controversy mentioned',
        summary: 'Their Wikipedia article mentions accusations, lawsuits or scandals.',
      }
    default:
      return {
        title: 'Nothing found',
        summary:
          'Their Wikipedia article mentions no convictions, arrests, accusations or controversy.',
      }
  }
}

function ExternalLink({ href, className, children }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

function GoogleLink({ name }) {
  return (
    <ExternalLink
      href={googleUrl(`"${name}" controversy OR scandal OR arrested OR convicted OR allegations`)}
    >
      Search Google
    </ExternalLink>
  )
}

// The first lines from the article, with the rest (and the categories and
// section names) behind "Show more".
function Evidence({ result }) {
  const [expanded, setExpanded] = useState(false)
  const hiddenLines = Math.max(0, result.mentions.length - LINES_SHOWN)
  const hasDetails = result.categories.length > 0 || result.sections.length > 0
  const lines = expanded ? result.mentions : result.mentions.slice(0, LINES_SHOWN)

  return (
    <>
      {lines.length > 0 && (
        <ul className="check-lines">
          {lines.map((line, i) => (
            <li key={i}>
              {line.before}
              <strong>{line.match}</strong>
              {line.after}
            </li>
          ))}
        </ul>
      )}

      {expanded && result.categories.length > 0 && (
        <p className="check-detail">Wikipedia files them under: {result.categories.join('; ')}.</p>
      )}

      {expanded && result.sections.length > 0 && (
        <p className="check-detail">
          Article sections:{' '}
          {result.sections.map((section, i) => (
            <Fragment key={section.heading}>
              {i > 0 && ', '}
              <ExternalLink href={section.url}>{section.heading}</ExternalLink>
            </Fragment>
          ))}
        </p>
      )}

      {(hiddenLines > 0 || hasDetails) && (
        <button type="button" className="check-toggle" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : hiddenLines > 0 ? `Show ${hiddenLines} more` : 'Show details'}
        </button>
      )}
    </>
  )
}

function CheckResult({ check, name }) {
  switch (check.status) {
    case 'loading':
      return <p className="check-summary">Checking Wikipedia and Wikidata...</p>

    case 'character':
      return (
        <>
          <p className="check-title">Fictional character</p>
          <p className="check-summary">Whatever they did, the writers made them do it.</p>
        </>
      )

    case 'meme':
      return (
        <>
          <p className="check-title">It's a meme, not a human</p>
          <p className="check-summary">Memes can't be shitty, only overused.</p>
        </>
      )

    case 'record':
    case 'legal':
    case 'controversy':
    case 'clean': {
      const { result } = check
      const { title, summary } = verdictText(result)
      return (
        <>
          <p className="check-title">{title}</p>
          <p className="check-summary">{summary}</p>
          <Evidence result={result} />
          <div className="check-footer">
            <p>
              Source: <ExternalLink href={result.url}>{result.title}</ExternalLink> on Wikipedia
              {result.description && `, ${result.description}`}.{' '}
              {result.verdict === 'clean'
                ? 'Wikipedia can still miss things.'
                : "It's your call: some lines may be about someone else."}
            </p>
            <GoogleLink name={name} />
          </div>
        </>
      )
    }

    case 'unknown':
      return (
        <>
          <p className="check-title">No idea</p>
          <p className="check-summary">There's no Wikipedia article for {name}.</p>
          <div className="check-footer">
            <GoogleLink name={name} />
          </div>
        </>
      )

    default:
      return (
        <>
          <p className="check-title">Couldn't reach Wikipedia</p>
          <p className="check-summary">Try again in a moment.</p>
          <div className="check-footer">
            <GoogleLink name={name} />
          </div>
        </>
      )
  }
}

function AuthorInfo({ quote }) {
  const kind = getKind(quote)
  const [check, setCheck] = useState({ status: 'idle' })
  const [isOpen, setIsOpen] = useState(false)
  const context = quote.context && <span className="author-context">, {quote.context}</span>

  if (kind === 'nobody') {
    return (
      <p className="quote-author">
        {quote.author}
        {context}
      </p>
    )
  }

  const runCheck = async () => {
    if (kind !== 'person') {
      setCheck({ status: kind })
      return
    }
    setCheck({ status: 'loading' })
    try {
      const result = await checkPerson(quote.author, quote.lookup)
      setCheck({ status: result.verdict, result })
    } catch {
      setCheck({ status: 'error' })
    }
  }

  // The link next to the name opens the check, and closes it again.
  // A result is kept, so reopening doesn't ask Wikipedia twice.
  const toggleCheck = () => {
    if (isOpen) {
      setIsOpen(false)
      return
    }
    setIsOpen(true)
    if (check.status === 'idle' || check.status === 'error') runCheck()
  }

  return (
    <div className="author-info">
      <p className="quote-author">
        <ExternalLink className="author-link" href={profileUrl(quote, kind)}>
          {quote.author}
        </ExternalLink>
        {context}
        <button
          type="button"
          className="shitty-link"
          aria-expanded={isOpen}
          onClick={toggleCheck}
        >
          {isOpen ? 'Hide check' : 'Is this a shitty human?'}
        </button>
      </p>

      {isOpen && (
        <div className="check-result" aria-live="polite">
          <CheckResult check={check} name={quote.author} />
        </div>
      )}
    </div>
  )
}

export default AuthorInfo
