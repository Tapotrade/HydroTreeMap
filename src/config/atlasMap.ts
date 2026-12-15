import type { Bounds } from '../lib/atlas.ts'

/**
 * Settings for the small "where it is" map on the River Basin Atlas page.
 * It is a sketch, not a survey map: good for "east or west, hills or Terai", nothing finer.
 */

/** Nepal's border, simplified to about 20 points (longitude, latitude). */
export const NEPAL_OUTLINE: [number, number][] = [
  [88.12, 27.88], [88.04, 27.45], [88.17, 26.81], [88.06, 26.41], [87.23, 26.4],
  [86.02, 26.63], [85.25, 26.73], [84.68, 27.23], [83.3, 27.36], [81.11, 28.42],
  [80.09, 28.79], [80.48, 29.73], [81.11, 30.18], [81.53, 30.42], [82.33, 30.12],
  [83.34, 29.46], [83.9, 29.32], [84.23, 28.84], [85.01, 28.64], [85.82, 28.2],
  [86.95, 27.97], [88.12, 27.88],
]

/**
 * Used in place of the "Basin location" row where the atlas's own figures cannot be used.
 * `reason` is shown on the map, so the guess is never passed off as the atlas's figure.
 */
export const BOUNDS_OVERRIDES: Record<string, { bounds: Bounds; reason: string }> = {
  Gandaki: {
    // Latitudes are the atlas's; longitudes are a rough reading of its River System map.
    bounds: { west: 82.88, east: 85.8, south: 27.35, north: 29.33 },
    reason: 'The atlas prints Babai\'s longitudes for Gandaki, so its east-west extent here is approximate.',
  },
  Kankai: {
    // The table misprints the first latitude; the basin's text gives 26° 26' 11".
    bounds: { west: 87.68, east: 88.136, south: 26.436, north: 27.107 },
    reason: 'Latitude taken from the atlas text, as the table misprints it.',
  },
}

/**
 * The atlas gives no coordinates for the Southern Blocks. These centres are placed by hand
 * from its description and location figure (page 179), and are marked as approximate.
 */
export const APPROX_CENTRES: Record<string, [number, number]> = {
  'Southern Block 1': [80.85, 28.6],
  'Southern Block 2A': [83.3, 27.55],
  'Southern Block 2B': [84.95, 27.1],
  'Southern Block 3': [85.75, 26.85],
  'Southern Block 4': [87.4, 26.62],
}

/** Which side of its dot a label goes, where the default (right) would collide. */
export const LABEL_SIDE: Record<string, 'left' | 'right' | 'above' | 'below'> = {
  Kankai: 'left',
  Mechi: 'below',
  Kamala: 'right',
  Babai: 'left',
  'West Rapti': 'below',
  Mahakali: 'above',
  'Southern Block 1': 'below',
  'Southern Block 2A': 'below',
  'Southern Block 2B': 'below',
  'Southern Block 3': 'below',
  'Southern Block 4': 'below',
}
