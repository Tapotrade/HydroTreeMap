import { type ReactNode, useState } from 'react'
import './Toolbar.css'

interface Props {
  /** Left of the first row. */
  search: ReactNode
  /** Right of the first row: expand, collapse and zoom. */
  view: ReactNode
  /** Second row on wide screens; behind the "Filters" button on phones. */
  filters: ReactNode
  /** Number of filters switched on, shown on the phone's "Filters" button. */
  activeFilters: number
}

/** Lays out every control above the map, so they sit in one place. */
export function Toolbar({ search, view, filters, activeFilters }: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  return (
    <div className="toolbar">
      <div className="toolbar-row">
        {search}
        <button
          type="button"
          className="btn filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          Filters
          {activeFilters > 0 && <span className="filters-count">{activeFilters}</span>}
        </button>
        <div className="view-controls">{view}</div>
      </div>
      <div id="filters" className="toolbar-row filters" data-open={filtersOpen}>
        {filters}
      </div>
    </div>
  )
}
