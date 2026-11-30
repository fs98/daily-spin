import { useState } from 'react'
import './CategoryButton.css'

// One compact category button: an animated icon (its `art`) and the name.
// The icon plays its animation on every click.
function CategoryButton({ category, isActive, onClick }) {
  const [isAnimating, setIsAnimating] = useState(false)
  const Art = category.art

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
      <span className="chip-art">
        <Art isAnimating={isAnimating} onAnimationEnd={() => setIsAnimating(false)} />
      </span>
      <span className="chip-label">{category.label}</span>
    </button>
  )
}

export default CategoryButton
