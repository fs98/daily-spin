import { Fragment, useState } from 'react'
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

// The answer is neutral on purpose: it says what the record shows and leaves
// the "shitty human" judgment to the reader.
const VERDICTS = {
  record: 'Criminal conviction on record.',
  legal: 'Wikipedia mentions legal trouble.',
  controversy: 'Wikipedia mentions accusations or controversy.',
  clean: 'Nothing found on Wikipedia.',
}

function ExternalLink({ href, className, children }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

function Evidence({ result }) {
  return (
    <>
      <p className="check-source">
        Checked: <ExternalLink href={result.url}>{result.title}</ExternalLink>
        {result.description && `, ${result.description}`}
      </p>

      {result.convictions.length > 0 && (
        <p className="check-text">
          <strong>Convicted of</strong> (Wikidata): {result.convictions.join(', ')}
        </p>
      )}

      {result.categories.length > 0 && (
        <p className="check-text">
          <strong>Wikipedia lists them under</strong>: {result.categories.join('; ')}
        </p>
      )}

      {result.sections.length > 0 && (
        <p className="check-text">
          <strong>Sections</strong>:{' '}
          {result.sections.map((section, i) => (
            <Fragment key={section.heading}>
              {i > 0 && ', '}
              <ExternalLink href={section.url}>{section.heading}</ExternalLink>
            </Fragment>
          ))}
        </p>
      )}

      {result.mentions.length > 0 && (
        <ul className="check-mentions">
          {result.mentions.map((mention, i) => (
            <li key={i}>
              {mention.before}
              <mark>{mention.match}</mark>
              {mention.after}{' '}
              <ExternalLink className="check-section-link" href={mention.url}>
                {mention.section}
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}

      {result.moreMentions > 0 && (
        <p className="check-text">
          <ExternalLink href={result.url}>
            {result.moreMentions} more {result.moreMentions === 1 ? 'mention' : 'mentions'} in
            the article
          </ExternalLink>
        </p>
      )}
    </>
  )
}

function CheckResult({ check, name }) {
  const googleLink = (
    <ExternalLink
      className="check-google"
      href={googleUrl(`"${name}" controversy OR scandal OR arrested OR convicted OR allegations`)}
    >
      Search Google for more
    </ExternalLink>
  )

  switch (check.status) {
    case 'loading':
      return <p className="check-title">Checking Wikipedia and Wikidata...</p>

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

    case 'record':
    case 'legal':
    case 'controversy':
      return (
        <>
          <p className="check-title">{VERDICTS[check.status]}</p>
          <Evidence result={check.result} />
          <p className="check-note">
            Whether that makes them a shitty human is your call. Some lines can be about
            someone else in the article.
          </p>
          {googleLink}
        </>
      )

    case 'clean':
      return (
        <>
          <p className="check-title">{VERDICTS.clean}</p>
          <Evidence result={check.result} />
          <p className="check-note">
            Their article mentions no convictions, arrests, accusations or controversy.
            Wikipedia can still miss things.
          </p>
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
