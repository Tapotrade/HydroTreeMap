import { totalsOf } from '../lib/buildTree.ts'
import { formatCount, formatMw } from '../lib/format.ts'
import type { Project } from '../lib/types.ts'
import './SummaryBar.css'

interface Props {
  provinces: string[]
  /** Where the data comes from, as each province file states it. */
  sources: string[]
  /** Projects that pass every filter: these make the totals. */
  shown: Project[]
  /** Size of the whole data set, to show "of 329" while a filter is on. */
  allCount: number
}

export function SummaryBar({ provinces, sources, shown, allCount }: Props) {
  const totals = totalsOf(shown)
  const filtered = totals.count !== allCount
  return (
    <header className="summary">
      <div className="brand">
        <h1>HydroTreeMap</h1>
        <p>
          Nepal hydropower · {provinces.join(', ')} {provinces.length === 1 ? 'Province' : 'Provinces'}
        </p>
      </div>
      <dl className="totals">
        <div>
          <dt>{filtered ? `Projects shown, of ${formatCount(allCount)}` : 'Projects'}</dt>
          <dd data-testid="total-projects">{formatCount(totals.count)}</dd>
        </div>
        <div>
          <dt>{filtered ? 'MW shown' : 'Total MW'}</dt>
          <dd data-testid="total-mw">{formatMw(totals.mw)}</dd>
        </div>
      </dl>
      {sources.length > 0 && <p className="source">Source: {sources.join('; ')}</p>}
      <nav className="header-actions" aria-label="Explore more">
        <a className="header-link header-link-secondary" href="#electricity">Electricity guide</a>
        <a className="header-link" href="#atlas">River Basin Atlas</a>
      </nav>
    </header>
  )
}
