import type { Project, ProjectRecord, ProvinceData } from './types.ts'

const TEXT_FIELDS = [
  'basin', 'subBasin', 'river', 'riverAsGiven', 'project',
  'category', 'province', 'localLevel', 'flags',
] as const
/** The tree cannot place or name a project without these. */
const REQUIRED_TEXT = new Set<string>(['basin', 'subBasin', 'river', 'project', 'category'])

function problemWith(record: Partial<ProjectRecord> | null): string | null {
  if (typeof record !== 'object' || record === null) return 'is not an object'
  if (typeof record.id !== 'number') return 'has no numeric "id"'
  for (const field of TEXT_FIELDS) {
    const value = record[field]
    if (typeof value !== 'string') return `has no text in "${field}"`
    if (REQUIRED_TEXT.has(field) && value.trim() === '') return `has an empty "${field}"`
  }
  if (typeof record.mw !== 'number' || !Number.isFinite(record.mw)) return 'has no numeric "mw"'
  if (!Array.isArray(record.districts)) return 'has no "districts" list'
  return null
}

/**
 * Checks a province file and passes its values through untouched.
 * Unusable records are reported in `problems`, never repaired or silently dropped.
 */
export function parseProvince(file: string, json: unknown): ProvinceData {
  const data = json as { province?: unknown; source?: unknown; projects?: unknown } | null
  if (!data || !Array.isArray(data.projects)) {
    throw new Error('the file has no "projects" list')
  }
  const projects: Project[] = []
  const problems: string[] = []
  const seenIds = new Set<number>()

  data.projects.forEach((record: ProjectRecord, index) => {
    const problem =
      problemWith(record) ?? (seenIds.has(record.id) ? `repeats id ${record.id}` : null)
    if (problem) {
      problems.push(`Record ${index + 1} ${problem}`)
      return
    }
    seenIds.add(record.id)
    projects.push({ ...record, key: `${file}:${record.id}`, file })
  })

  return {
    file,
    province: typeof data.province === 'string' ? data.province : file,
    source: typeof data.source === 'string' ? data.source : '',
    projects,
    problems,
  }
}

/**
 * Projects that look identical in two different province files. A project on a
 * provincial border could be listed in both, which would count its MW twice.
 */
export function findCrossFileRepeats(projects: Project[]): Project[] {
  const firstFile = new Map<string, string>()
  return projects.filter((p) => {
    const identity = JSON.stringify([p.project, p.mw, p.category])
    const file = firstFile.get(identity)
    if (file === undefined) firstFile.set(identity, p.file)
    return file !== undefined && file !== p.file
  })
}
