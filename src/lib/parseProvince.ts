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
  if (record.surveyLicense !== undefined) {
    const licence = record.surveyLicense as unknown as Record<string, unknown> | null
    if (typeof licence !== 'object' || licence === null) return 'has a "surveyLicense" that is not an object'
    for (const field of LICENCE_FIELDS) {
      if (typeof licence[field] !== 'string') return `has no text in "surveyLicense.${field}"`
    }
    for (const field of ['issued', 'validUntil'] as const) {
      if (!BS_DATE.test(licence[field] as string)) {
        return `has "surveyLicense.${field}" not written as a BS date like 2082-03-16`
      }
    }
  }
  if (record.company !== undefined) {
    const company = record.company as unknown as Record<string, unknown> | null
    if (typeof company !== 'object' || company === null) return 'has a "company" that is not an object'
    for (const field of ['name', 'role', 'source'] as const) {
      if (typeof company[field] !== 'string' || company[field].trim() === '') {
        return `has no text in "company.${field}"`
      }
    }
    if (!/^https?:\/\//.test(company.source as string)) return 'has a "company.source" that is not a web link'
  }
  return null
}

const LICENCE_FIELDS = ['number', 'issued', 'validUntil', 'promoter'] as const
/** Year-month-day as DoED writes it. Only the shape is checked: the value is never changed. */
const BS_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Checks a province file and passes its values through untouched.
 * Unusable records are reported in `problems`, never repaired or silently dropped.
 */
export function parseProvince(file: string, json: unknown): ProvinceData {
  const data = json as { province?: unknown; source?: unknown; projects?: unknown } | null
  if (!data || !Array.isArray(data.projects)) {
    throw new Error('the file has no "projects" list')
  }
  const province = typeof data.province === 'string' ? data.province : file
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
    projects.push({ ...record, key: `${file}:${record.id}`, file, fileProvince: province })
  })

  return {
    file,
    province,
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
