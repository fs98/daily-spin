import './JelloStapler.css'

// The Office button: a stapler stuck in a block of Jell-O (Jim's classic
// prank). The jelly wobbles when clicked.
function JelloStapler({ isAnimating, onAnimationEnd }) {
  return (
    <svg className="jello-stapler" viewBox="8 6 104 74" aria-hidden="true">
      <ellipse className="jello-shadow" cx="60" cy="76" rx="46" ry="3.5" />
      <g
        className={isAnimating ? 'jello is-animating' : 'jello'}
        onAnimationEnd={onAnimationEnd}
      >
        {/* The stapler, drawn first so it sits inside the jelly */}
        <g className="stapler">
          <rect x="26" y="52" width="70" height="9" rx="4.5" />
          <rect
            x="28"
            y="38"
            width="66"
            height="10"
            rx="5"
            transform="rotate(-6 92 48)"
          />
          <circle cx="90" cy="50" r="6" />
          <rect className="stapler-detail" x="32" y="55" width="22" height="2.5" rx="1.25" />
        </g>
        {/* The jelly block, see-through so the stapler shows */}
        <rect className="jello-block" x="14" y="16" width="92" height="56" rx="12" />
        <path className="jello-top" d="M22 24 H98" />
        <path className="jello-shine" d="M22 32 V50" />
        <path className="jello-shine" d="M28 26 H44" />
      </g>
    </svg>
  )
}

export default JelloStapler
