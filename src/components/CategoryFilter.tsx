import { categoryStyle, countByCategory } from '../config/categories.ts'
import { formatCount } from '../lib/format.ts'
import type { Project } from '../lib/types.ts'
import './CategoryFilter.css'

interface Props {
  /** Projects that pass every filter except the category ticks: these make the counts. */
  projects: Project[]
  hiddenCategories: string[]
  onToggle: (category: string) => void
}

/** One tick box per category. It doubles as the colour legend for the map. */
export function CategoryFilter({ projects, hiddenCategories, onToggle }: Props) {
  return (
    <fieldset className="category-filter">
      <legend>Category</legend>
      {countByCategory(projects).map(({ category, count }) => (
        <label key={category} style={categoryStyle(category)}>
          <input
            type="checkbox"
            checked={!hiddenCategories.includes(category)}
            onChange={() => onToggle(category)}
          />
          <span className="category-name">{category}</span>
          <span className="category-count">{formatCount(count)}</span>
        </label>
      ))}
    </fieldset>
  )
}
