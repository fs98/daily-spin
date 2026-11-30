import { useState } from 'react'
import {
  checkPerson,
  googleUrl,
  knowYourMemeUrl,
  wikipediaSearchUrl,
  wikipediaUrl,
} from '../lookup'
import './AuthorInfo.css'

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

function ExternalLink({ href, className, children }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

function CheckedArticle({ result }) {
  return (
    <p className="check-source">
      Checked: <ExternalLink href={result.url}>{result.title}</ExternalLink>
      {result.description && `, ${result.description}`}
    </p>
  )
}

function CheckResult({ check, name }) {
  const googleLink = (
    <ExternalLink className="check-google" href={googleUrl(`"${name}" controversy`)}>
      Search Google for controversies
    </ExternalLink>
  )

  switch (check.status) {
    case 'loading':
      return <p className="check-title">Checking Wikipedia...</p>

    case 'character':
      return (
        <>
          <p className="check-title">Fictional character.</p>
          <p className="check-text">Whatever they did, the writers made them do it.</p>
        </>
      )

    case 'meme':
      return (
        <>
          <p className="check-title">It's a meme, not a human.</p>
          <p className="check-text">Memes can't be shitty, only overused.</p>
        </>
      )

    case 'flagged':
      return (
        <>
          <p className="check-title">Maybe. Wikipedia has a section on this.</p>
          <CheckedArticle result={check.result} />
          <ul className="check-flags">
            {check.result.flags.map((flag) => (
              <li key={flag.heading}>
                <ExternalLink className="check-flag-heading" href={flag.url}>
                  {flag.heading}
                </ExternalLink>
                {flag.excerpt && <span className="check-text"> {flag.excerpt}</span>}
              </li>
            ))}
          </ul>
          {googleLink}
        </>
      )

    case 'clean':
      return (
        <>
          <p className="check-title">Probably not. Nothing flagged on Wikipedia.</p>
          <p className="check-text">
            Their article has no section on controversies, legal trouble or crimes. That's
            no guarantee.
          </p>
          <CheckedArticle result={check.result} />
          {googleLink}
        </>
      )

    case 'unknown':
      return (
        <>
          <p className="check-title">No idea. There's no Wikipedia article for {name}.</p>
          {googleLink}
        </>
      )

    default:
      return (
        <>
          <p className="check-title">Couldn't reach Wikipedia right now.</p>
          {googleLink}
        </>
      )
  }
}

function AuthorInfo({ quote }) {
  const kind = getKind(quote)
  const [check, setCheck] = useState({ status: 'idle' })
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

  return (
    <div className="author-info">
      <p className="quote-author">
        <ExternalLink className="author-link" href={profileUrl(quote, kind)}>
          {quote.author}
        </ExternalLink>
        {context}
        <ExternalLink className="author-google" href={googleUrl(quote.lookup ?? quote.author)}>
          Google
        </ExternalLink>
      </p>

      {check.status === 'idle' ? (
        <button type="button" className="shitty-button" onClick={runCheck}>
          Is this a shitty human?
        </button>
      ) : (
        <div className="check-result" aria-live="polite">
          <CheckResult check={check} name={quote.author} />
        </div>
      )}
    </div>
  )
}

export default AuthorInfo
