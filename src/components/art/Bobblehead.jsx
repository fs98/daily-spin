import './Bobblehead.css'

// The Office button: an original office-worker bobblehead (shirt, tie,
// friendly face). Its head bobbles on a spring when clicked.
function Bobblehead({ isAnimating, onAnimationEnd }) {
  return (
    <svg className="bobblehead" viewBox="4 2 32 52" aria-hidden="true">
      {/* Body: shirt and tie */}
      <path className="bobble-shirt" d="M8 53 C8 43 13 39 20 39 C27 39 32 43 32 53 Z" />
      <path className="bobble-tie" d="M20 40 L17.6 43.5 L20 52 L22.4 43.5 Z" />
      <path className="bobble-collar" d="M16 39.6 L20 43 L24 39.6" />

      {/* The spring the head sits on */}
      <path className="bobble-spring" d="M20 29 L17.5 31 L22.5 33 L17.5 35 L22.5 37 L20 39" />

      <g
        className={isAnimating ? 'bobble-head is-animating' : 'bobble-head'}
        onAnimationEnd={onAnimationEnd}
      >
        <circle className="bobble-face" cx="20" cy="17" r="12" />
        <path
          className="bobble-hair"
          d="M8.4 16.5 C7.8 8.5 12.8 4.5 20 4.5 C27.2 4.5 32.4 8.2 31.6 15.4 C28.2 11.2 22 9.6 15.2 11.6 C12.2 12.6 10 14.4 8.4 16.5 Z"
        />
        <circle className="bobble-cheek" cx="13.6" cy="21.4" r="1.9" />
        <circle className="bobble-cheek" cx="26.4" cy="21.4" r="1.9" />
        <circle className="bobble-eye" cx="16" cy="18" r="1.4" />
        <circle className="bobble-eye" cx="24" cy="18" r="1.4" />
        <path className="bobble-smile" d="M16.2 22.6 Q20 26.2 23.8 22.6" />
      </g>
    </svg>
  )
}

export default Bobblehead
