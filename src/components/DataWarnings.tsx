import { useMemo } from 'react'
import type { LoadResult } from '../lib/loadProvinces.ts'
import { findCrossFileRepeats } from '../lib/parseProvince.ts'
import { formatProjects } from '../lib/format.ts'
import './DataWarnings.css'

/** Says on screen when the totals are incomplete or may count something twice. */
export function DataWarnings({ data }: { data: LoadResult }) {
  const repeats = useMemo(
    () => findCrossFileRepeats(data.provinces.flatMap((p) => p.projects)),
    [data],
  )
  const left = data.provinces.flatMap((p) =>
    p.problems.map((problem) => `${p.file}: ${problem}. It is left out of the tree and totals.`),
  )
  const messages = [...data.failures, ...left]
  if (messages.length === 0 && repeats.length === 0) return null

  return (
    <details className="warnings" open={messages.length > 0}>
      <summary>Check the data: totals may be wrong</summary>
      <ul>
        {messages.map((message) => <li key={message}>{message}</li>)}
        {repeats.length > 0 && (
          <li>
            {formatProjects(repeats.length)} with the same name, MW and category as one in another
            province file. Totals count both:{' '}
            {repeats.map((p) => `${p.project} (${p.file})`).join(', ')}
          </li>
        )}
      </ul>
    </details>
  )
}
