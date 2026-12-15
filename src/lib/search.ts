import type { Project } from './types.ts'

export function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

/** Matches project name, river name, the river name as given in the source, or company name. */
export function searchProjects(projects: Project[], query: string): Project[] {
  const needle = normalise(query)
  if (!needle) return projects
  return projects.filter((p) =>
    [p.project, p.river, p.riverAsGiven, p.company?.name ?? ''].some((text) =>
      normalise(text).includes(needle),
    ),
  )
}
