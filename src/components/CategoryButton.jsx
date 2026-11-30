import { useState } from 'react'
import './CategoryButton.css'

// One compact category button. It shows either a line icon or, for
// categories with `art` (the mustache, the coffee mug), a small drawing
// that plays its animation on every click.
function CategoryButton({ category, isActive, onClick }) {
  const [isAnimating, setIsAnimating] = useState(false)
  const { art: Art, icon: Icon } = category

  const handleClick = () => {
    setIsAnimating(true)
    onClick()
  }

  return (
    <button
      type="button"
      className="category-chip"
      aria-pressed={isActive}
      onClick={handleClick}
    >
      {Art ? (
        <span className="chip-art">
          <Art isAnimating={isAnimating} onAnimationEnd={() => setIsAnimating(false)} />
        </span>
      ) : (
        <span className="chip-icon">
          <Icon />
        </span>
      )}
      <span className="chip-label">{category.label}</span>
    </button>
  )
}

export default CategoryButton
