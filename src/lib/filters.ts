import type { Project } from './types.ts'

/**
 * All filters live here. The summary, tree and search use the output of
 * `applyFilters`, so their totals follow automatically.
 *
 * To add one:
 *   1. Add its field to `Filters` and its "off" value to `NO_FILTERS`.
 *   2. Apply it in `applyFilters` (and count it in `activeFilterCount`).
 *   3. Put its control in the `filters` slot of <Toolbar> in components/Explorer.tsx.
 *
 * Note: the JSON has no date field yet, so a date filter needs one first.
 */
export interface Filters {
  /**
   * Categories the user unticked. Storing the hidden ones, not the shown ones,
   * means a category that appears in a new province file is shown by default.
   */
  hiddenCategories: string[]
  /** Only projects with more than this many MW. 0 means any capacity. */
  minMw: number
  /** Only this province (see `Project.fileProvince`). '' means all provinces. */
  province: string
}

export const NO_FILTERS: Filters = { hiddenCategories: [], minMw: 0, province: '' }

/** The capacity choices offered, in MW. */
export const MIN_MW_OPTIONS = [0, 1, 5, 10, 25, 100] as const

export function applyFilters(projects: Project[], filters: Filters): Project[] {
  const hidden = new Set(filters.hiddenCategories)
  return projects.filter(
    (p) =>
      !hidden.has(p.category) &&
      (filters.minMw === 0 || p.mw > filters.minMw) &&
      (filters.province === '' || p.fileProvince === filters.province),
  )
}

export function activeFilterCount(filters: Filters): number {
  return (
    (filters.hiddenCategories.length > 0 ? 1 : 0) +
    (filters.minMw > 0 ? 1 : 0) +
    (filters.province !== '' ? 1 : 0)
  )
}
