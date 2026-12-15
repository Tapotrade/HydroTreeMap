/** One record, exactly as it appears in a province JSON file. */
export interface ProjectRecord {
  id: number
  basin: string
  subBasin: string
  river: string
  riverAsGiven: string
  project: string
  mw: number
  category: string
  province: string
  districts: string[]
  localLevel: string
  flags: string
}

export interface Project extends ProjectRecord {
  /** Unique across files. `id` alone is not: every province file may start at 1. */
  key: string
  /** File the record came from, e.g. "koshi-projects.json". */
  file: string
}

export interface ProvinceData {
  file: string
  province: string
  source: string
  projects: Project[]
  /** Records that could not be used, described for the on-screen warning. */
  problems: string[]
}
