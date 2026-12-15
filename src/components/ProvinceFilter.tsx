interface Props {
  /** Every province to list, in order. */
  provinces: string[]
  /** Provinces that have a data file. The rest are listed but cannot be chosen yet. */
  withData: ReadonlySet<string>
  /** '' means all provinces. */
  value: string
  onChange: (province: string) => void
}

export function ProvinceFilter({ provinces, withData, value, onChange }: Props) {
  return (
    <label className="field">
      <span className="field-label">Province</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All provinces</option>
        {provinces.map((name) => (
          <option key={name} value={name} disabled={!withData.has(name)}>
            {withData.has(name) ? name : `${name} (data coming soon)`}
          </option>
        ))}
      </select>
    </label>
  )
}
