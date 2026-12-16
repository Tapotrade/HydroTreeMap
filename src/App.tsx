import { lazy, Suspense, useEffect, useState } from 'react'
import { Explorer } from './components/Explorer.tsx'
import { useHash } from './hooks/useHash.ts'
import { loadProvinces, type LoadResult } from './lib/loadProvinces.ts'

/** Loaded only when opened, so the project map does not download the atlas. */
const AtlasPage = lazy(() => import('./components/AtlasPage.tsx'))
/** Loaded only when opened, so the project map does not download the learning guide. */
const ElectricityPage = lazy(() => import('./components/ElectricityPage.tsx'))

export function App() {
  const hash = useHash()
  if (hash === 'atlas' || hash.startsWith('atlas/')) {
    return (
      <Suspense fallback={<p className="page-message">Loading the atlas…</p>}>
        <AtlasPage slug={hash.slice('atlas/'.length)} />
      </Suspense>
    )
  }
  if (hash === 'electricity' || hash.startsWith('electricity/')) {
    return (
      <Suspense fallback={<p className="page-message">Loading the electricity guide…</p>}>
        <ElectricityPage slug={hash.slice('electricity/'.length)} />
      </Suspense>
    )
  }
  return <ProjectMap />
}

function ProjectMap() {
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
