import { MIN_MW_OPTIONS } from '../lib/filters.ts'

interface Props {
  minMw: number
  onChange: (mw: number) => void
}

export function CapacityFilter({ minMw, onChange }: Props) {
  return (
    <label className="field">
      <span className="field-label">Capacity</span>
      <select value={minMw} onChange={(event) => onChange(Number(event.target.value))}>
        {MIN_MW_OPTIONS.map((mw) => (
          <option key={mw} value={mw}>{mw === 0 ? 'Any' : `More than ${mw} MW`}</option>
        ))}
      </select>
    </label>
  )
}
