import { useState } from 'react'
import './CategoryButton.css'
import './ShapedButton.css'

// A category button where the drawing itself is the button
// (the Steve Harvey mustache, the stapler in Jell-O). The drawing
// plays its animation on every click.
function ShapedButton({ category, isActive, onClick }) {
  const [isAnimating, setIsAnimating] = useState(false)
  const Art = category.art

  const handleClick = () => {
    setIsAnimating(true)
    onClick()
  }

  return (
    <button
      type="button"
      className="category-tile shaped-tile"
      aria-pressed={isActive}
      onClick={handleClick}
    >
      <Art isAnimating={isAnimating} onAnimationEnd={() => setIsAnimating(false)} />
      <span className="tile-label">{category.label}</span>
      <span className="tile-caption">{category.caption}</span>
    </button>
  )
}

export default ShapedButton
