/**
 * Nepal's seven provinces, in their official order. The selector and the map
 * list every one, so a province without a data file yet shows as "coming soon".
 * A province file whose name is not here still loads and is listed after these.
 */
export const PROVINCES = [
  'Koshi',
  'Madhesh',
  'Bagmati',
  'Gandaki',
  'Lumbini',
  'Karnali',
  'Sudurpashchim',
] as const

/** Every province to offer: the seven above, then any other name found in the data. */
export function allProvinces(withData: string[]): string[] {
  const known: string[] = [...PROVINCES]
  return [...known, ...withData.filter((name) => !known.includes(name))]
}
