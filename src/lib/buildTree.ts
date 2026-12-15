import type { Project } from './types.ts'

/** The branch levels, root first. Projects are the leaves below the last one. */
export const LEVELS = ['province', 'basin', 'subBasin', 'river'] as const
export type Level = (typeof LEVELS)[number]

export const LEVEL_LABELS: Record<Level, string> = {
  province: 'Province',
  basin: 'Basin',
  subBasin: 'Sub-basin',
  river: 'River',
}

export interface Totals {
  count: number
  mw: number
}

export interface Branch extends Totals {
  /** The full path, because one river name can occur in two sub-basins. */
  key: string
  level: Level
  name: string
  branches: Branch[]
  /** Filled on the last level only. */
  projects: Project[]
}

/** The name a project has at one level. Provinces come from the file, see `Project.fileProvince`. */
export function valueAt(project: Project, level: Level): string {
  return level === 'province' ? project.fileProvince : project[level]
}

export function totalsOf(projects: Project[]): Totals {
  return { count: projects.length, mw: projects.reduce((sum, p) => sum + p.mw, 0) }
}

/** Keys of the branches that contain a project, root first. */
export function branchKeysOf(project: Project): string[] {
  return LEVELS.map((_, depth) =>
    JSON.stringify(LEVELS.slice(0, depth + 1).map((level) => valueAt(project, level))),
  )
}

/** Groups by the values as they are, in the order they first appear in the data. */
export function buildTree(projects: Project[], depth = 0): Branch[] {
  const level = LEVELS[depth]
  const groups = new Map<string, Project[]>()
  for (const project of projects) {
    const name = valueAt(project, level)
    const group = groups.get(name)
    if (group) group.push(project)
    else groups.set(name, [project])
  }
  const isLast = depth === LEVELS.length - 1
  return [...groups].map(([name, members]) => ({
    key: branchKeysOf(members[0])[depth],
    level,
    name,
    ...totalsOf(members),
    branches: isLast ? [] : buildTree(members, depth + 1),
    projects: isLast ? members : [],
  }))
}

/** Every branch at every level, as one flat list. */
export function allBranches(tree: Branch[]): Branch[] {
  return tree.flatMap((branch) => [branch, ...allBranches(branch.branches)])
}

/** The data marks uncertain groupings in the name itself. */
export function isUnverified(name: string): boolean {
  return /\bunverified\b/i.test(name)
}
