import { parseProvince } from './parseProvince.ts'
import { allProvinces } from '../config/provinces.ts'
import type { ProvinceData } from './types.ts'

/**
 * Every file matching data/*-projects.json, found by Vite at build time.
 * Adding a province means adding a file there. Nothing here needs to change.
 */
const PROVINCE_FILES = import.meta.glob<string>('/data/*-projects.json', {
  query: '?url',
  import: 'default',
  eager: true,
})

export interface LoadResult {
  provinces: ProvinceData[]
  /** One message per file that could not be loaded at all. */
  failures: string[]
}

async function loadFile(file: string, url: string): Promise<ProvinceData> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`the server answered ${response.status}`)
  return parseProvince(file, await response.json())
}

export async function loadProvinces(): Promise<LoadResult> {
  const files = Object.entries(PROVINCE_FILES).map(([path, url]) => ({
    file: path.split('/').pop()!,
    url,
  }))
  const settled = await Promise.allSettled(files.map(({ file, url }) => loadFile(file, url)))

  const result: LoadResult = { provinces: [], failures: [] }
  settled.forEach((outcome, i) => {
    if (outcome.status === 'fulfilled') result.provinces.push(outcome.value)
    else {
      const reason = outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason)
      result.failures.push(`${files[i].file} could not be loaded: ${reason}`)
    }
  })
  const provinceOrder = new Map(
    allProvinces(result.provinces.map(({ province }) => province)).map((name, index) => [name, index]),
  )
  result.provinces.sort(
    (a, b) => (provinceOrder.get(a.province) ?? 0) - (provinceOrder.get(b.province) ?? 0),
  )
  return result
}
