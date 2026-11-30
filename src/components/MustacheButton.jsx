import { useState } from 'react'
import './CategoryButton.css'
import './MustacheButton.css'

// The Steve Harvey button: a big, proud mustache that wiggles when clicked.
function MustacheButton({ category, isActive, onClick }) {
  const [isWiggling, setIsWiggling] = useState(false)

  const handleClick = () => {
    setIsWiggling(true)
    onClick()
  }

  return (
    <button
      type="button"
      className="category-tile mustache-tile"
      aria-pressed={isActive}
      onClick={handleClick}
    >
      <svg
        className={isWiggling ? 'mustache is-wiggling' : 'mustache'}
        onAnimationEnd={() => setIsWiggling(false)}
        viewBox="0 0 200 80"
        aria-hidden="true"
      >
        <path
          className="mustache-hair"
          d="M100 20 C92 10 76 6 60 8 C40 10 22 22 12 40 C6 50 4 60 8 66 C12 70 20 68 26 62 C36 54 50 54 64 58 C78 62 90 62 100 54 C110 62 122 62 136 58 C150 54 164 54 174 62 C180 68 188 70 192 66 C196 60 194 50 188 40 C178 22 160 10 140 8 C124 6 108 10 100 20 Z"
        />
        <g className="mustache-texture">
          <path d="M84 22 C80 30 78 38 78 48" />
          <path d="M70 18 C64 26 60 36 58 46" />
          <path d="M54 20 C46 28 40 38 36 50" />
          <path d="M38 28 C30 36 24 46 20 56" />
          <path d="M116 22 C120 30 122 38 122 48" />
          <path d="M130 18 C136 26 140 36 142 46" />
          <path d="M146 20 C154 28 160 38 164 50" />
          <path d="M162 28 C170 36 176 46 180 56" />
        </g>
      </svg>
      <span className="tile-label">{category.label}</span>
      <span className="tile-caption">{category.caption}</span>
    </button>
  )
}

export default MustacheButton
