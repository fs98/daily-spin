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
        // The key makes React redraw the quote, which replays the fade-in.
        <div className="quote-body" key={spinCount}>
          <span className="quote-eyebrow">{category.label}</span>
          <blockquote className="quote-text">{quote.quote}</blockquote>
          <p className="quote-author">{quote.author}</p>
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
