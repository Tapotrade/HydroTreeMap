import { totalsOf } from '../data/buildTree.ts'
import { categoryStyle, countByCategory } from '../data/categories.ts'
import type { Project } from '../data/types.ts'
import { formatCount, formatMw } from '../format.ts'

interface Props {
  provinces: string[]
  /** Projects that pass every filter: these make the totals. */
  shown: Project[]
  /** Projects that pass every filter except the category ticks: these make the tick counts. */
  forCategoryCounts: Project[]
  /** Size of the whole data set, to show "of 329" while a filter is on. */
  allCount: number
  hiddenCategories: string[]
  onToggleCategory: (category: string) => void
}

/** Overall totals. The category tick boxes double as the colour legend. */
export function SummaryBar(props: Props) {
  const totals = totalsOf(props.shown)
  const filtered = totals.count !== props.allCount
  return (
    <header className="summary">
      <div className="brand">
        <h1>HydroTreeMap</h1>
        <p>
          Nepal hydropower, {props.provinces.join(', ')}{' '}
          {props.provinces.length === 1 ? 'Province' : 'Provinces'}
        </p>
      </div>
      <dl className="totals">
        <div>
          <dt>{filtered ? `Projects shown, of ${formatCount(props.allCount)}` : 'Total projects'}</dt>
          <dd data-testid="total-projects">{formatCount(totals.count)}</dd>
        </div>
        <div>
          <dt>{filtered ? 'MW shown' : 'Total MW'}</dt>
          <dd data-testid="total-mw">{formatMw(totals.mw)}</dd>
        </div>
      </dl>
      <fieldset className="legend">
        <legend className="sr-only">Show categories</legend>
        {countByCategory(props.forCategoryCounts).map(({ category, count }) => (
          <label key={category} style={categoryStyle(category)}>
            <input
              type="checkbox"
              checked={!props.hiddenCategories.includes(category)}
              onChange={() => props.onToggleCategory(category)}
            />
            <span className="legend-name">{category}</span>
            <strong>{formatCount(count)}</strong>
          </label>
        ))}
      </fieldset>
    </header>
  )
}
