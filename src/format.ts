// The source data has at most 3 decimals. Rounding there only removes
// floating-point noise from sums (11963.873999999994 becomes 11,963.874).
const mwFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })
const countFormat = new Intl.NumberFormat('en-US')

export const formatMw = (mw: number) => mwFormat.format(mw)
export const formatCount = (count: number) => countFormat.format(count)
export const formatProjects = (count: number) =>
  `${formatCount(count)} ${count === 1 ? 'project' : 'projects'}`
