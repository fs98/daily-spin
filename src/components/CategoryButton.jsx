import './CategoryButton.css'

function CategoryButton({ category, isActive, onClick }) {
  const Icon = category.icon

  return (
    <button
      type="button"
      className="category-tile"
      aria-pressed={isActive}
      onClick={onClick}
    >
      <span className="tile-icon">
        <Icon />
      </span>
      <span className="tile-label">{category.label}</span>
      <span className="tile-caption">{category.caption}</span>
    </button>
  )
}

export default CategoryButton
