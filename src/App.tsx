import { useEffect, useState } from 'react'
import { Explorer } from './components/Explorer.tsx'
import { loadProvinces, type LoadResult } from './data/loadProvinces.ts'

export function App() {
  const [data, setData] = useState<LoadResult | null>(null)

  useEffect(() => {
    let active = true
    loadProvinces().then((result) => active && setData(result))
    return () => {
      active = false
    }
  }, [])

  if (!data) return <p className="page-message">Loading projects…</p>
  if (data.provinces.length === 0) {
    return (
      <div className="page-message" role="alert">
        <p>No project data could be loaded.</p>
        {data.failures.map((failure) => <p key={failure}>{failure}</p>)}
      </div>
    )
  }
  return <Explorer data={data} />
}
