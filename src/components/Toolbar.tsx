import { MIN_MW_OPTIONS } from '../data/filters.ts'
import { formatProjects } from '../format.ts'

interface Props {
  query: string
  onSearch: (text: string) => void
  /** null when no search is active. */
  matchCount: number | null
  minMw: number
  onMinMw: (mw: number) => void
  /** Number of filters switched on, so "Clear filters" shows only when useful. */
  activeFilters: number
  onClearFilters: () => void
  onExpandAll: () => void
  onCollapseAll: () => void
}

export function Toolbar(props: Props) {
  return (
    <div className="toolbar">
      <input
        type="search"
        aria-label="Search by project or river name"
        placeholder="Search project or river"
        value={props.query}
        onChange={(event) => props.onSearch(event.target.value)}
      />
      {/* Filter controls. The category tick boxes are in the summary bar's legend. */}
      <label className="capacity">
        <span>Capacity</span>
        <select value={props.minMw} onChange={(event) => props.onMinMw(Number(event.target.value))}>
          {MIN_MW_OPTIONS.map((mw) => (
            <option key={mw} value={mw}>{mw === 0 ? 'Any' : `More than ${mw} MW`}</option>
          ))}
        </select>
      </label>
      {props.activeFilters > 0 && (
        <button type="button" onClick={props.onClearFilters}>Clear filters</button>
      )}
      <div className="toolbar-buttons">
        <button type="button" onClick={props.onExpandAll}>Expand all</button>
        <button type="button" onClick={props.onCollapseAll}>Collapse all</button>
      </div>
      <p className="match-count" role="status">
        {props.matchCount !== null && `${formatProjects(props.matchCount)} found`}
      </p>
    </div>
  )
}
