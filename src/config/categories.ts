import type { CSSProperties } from 'react'
import type { Project } from '../lib/types.ts'

interface CategoryColour {
  fill: string
  /** Text colour that is readable on top of the fill. */
  ink: string
}

const DARK = '#0c1f28'
const LIGHT = '#ffffff'

/**
 * Legend order and colours. Checked to stay distinguishable with the common
 * forms of colour blindness, so re-check the set before changing one.
 */
const COLOURS: Record<string, CategoryColour> = {
  Operation: { fill: '#1f9d4d', ink: DARK },
  Construction: { fill: '#eda100', ink: DARK },
  'Survey License': { fill: '#b5122b', ink: LIGHT },
  'Application (Construction)': { fill: '#45a0ea', ink: DARK },
  'Application (Survey)': { fill: '#6b35b8', ink: LIGHT },
}
/** A category this list does not know still shows and counts, in grey. */
const UNKNOWN: CategoryColour = { fill: '#5d6b72', ink: LIGHT }

export function categoryStyle(category: string): CSSProperties {
  const { fill, ink } = COLOURS[category] ?? UNKNOWN
  return { '--cat': fill, '--cat-ink': ink } as CSSProperties
}

export function countByCategory(projects: Project[]): { category: string; count: number }[] {
  const counts = new Map(Object.keys(COLOURS).map((category) => [category, 0]))
  for (const p of projects) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  return [...counts].map(([category, count]) => ({ category, count }))
}
