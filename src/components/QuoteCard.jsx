import AuthorInfo from './AuthorInfo'
import MemeGif from './MemeGif'
import './QuoteCard.css'

const MESSAGES = {
  idle: 'Pick a category above to get your first quote.',
  loading: 'Loading quotes...',
  error: 'Could not load the quotes. Click the button again to retry.',
}

function QuoteCard({ status, quote, category, spinCount, onSpinAgain }) {
  return (
    <section className="quote-card" aria-live="polite">
      <span className="quote-mark" aria-hidden="true">
        “
      </span>

      {status === 'ready' && quote ? (
        // The key makes React redraw the quote, which replays the fade-in
        // and resets the shitty-human check.
        <div className="quote-body" key={spinCount}>
          <blockquote className="quote-text">{quote.quote}</blockquote>
          {quote.gif && <MemeGif id={quote.gif} description={`${quote.author} GIF`} />}
          <AuthorInfo quote={quote} />
          {category.credit && (
            <p className="quote-credit">
              Quote via{' '}
              <a href={category.credit.url} target="_blank" rel="noreferrer">
                {category.credit.name}
              </a>
            </p>
          )}
          <button type="button" className="spin-again" onClick={onSpinAgain}>
            Spin again
          </button>
        </div>
      ) : (
        <p className="quote-placeholder">{MESSAGES[status]}</p>
      )}
    </section>
  )
}

export default QuoteCard
