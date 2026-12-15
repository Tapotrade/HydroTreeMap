/**
 * The River Basin Atlas of Nepal (WECS), copied by hand into data/river-atlas.json.
 * Every value is a string as the atlas prints it (with checked corrections, see the data's
 * source note), so nothing here does arithmetic on it.
 */
export interface AtlasRiver {
  name: string
  /** From the flow line diagram, e.g. "32 km". Empty when not given. */
  length: string
  /** The salient-features table's figure, only where it differs from the diagram's. */
  tableLength?: string
  /** Catchment area as printed, e.g. "2367 km²". */
  area: string
  /** The river it flows into. Empty for a main stem. */
  joins: string
  /** Where it joins, as a distance along `joins` from that river's 0 km point. */
  at: string
  /** Upstream part in China, as printed on the diagram. */
  china?: string
  /** "India" for a tributary that joins from the Indian bank. */
  side?: string
  note?: string
}

export interface AtlasBasin {
  name: string
  kind: 'Basin' | 'Southern Block'
  mainRiver: string
  /** The atlas's own printed page numbers. null where the atlas has no such page. */
  atlasPages: { features: number; flowLine: number | null; riverSystem: number }
  /** [label, value] rows of the salient-features table, in the atlas's order. */
  features: [string, string][]
  subBasins: string[]
  totalArea: string
  rivers: AtlasRiver[]
  landmarks: string[]
  /** Hydrological station labels as printed, e.g. "Chatara-695, 288 km". */
  stations: string[]
  /** Where the atlas disagrees with itself or is unclear. */
  notes: string[]
}

export interface Atlas {
  source: { title: string; publisher: string; note: string; disclaimer: string }
  basins: AtlasBasin[]
}

export interface RiverNode {
  river: AtlasRiver
  children: RiverNode[]
}

export function slugOf(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** First number in a printed distance ("about 30 km" gives 30), for ordering only. */
function distance(at: string): number {
  const match = /\d+(\.\d+)?/.exec(at)
  return match ? Number(match[0]) : Infinity
}

/**
 * Nests each river under the one it joins, ordered downstream by where it joins.
 * A river whose `joins` names no river in the list stays at the top, so none is lost.
 */
export function riverTree(rivers: AtlasRiver[]): RiverNode[] {
  const nodes = new Map(rivers.map((river) => [river.name, { river, children: [] as RiverNode[] }]))
  const roots: RiverNode[] = []
  for (const node of nodes.values()) {
    const parent = nodes.get(node.river.joins)
    if (parent && parent !== node && !isAncestor(node, parent, nodes)) parent.children.push(node)
    else roots.push(node)
  }
  const sort = (list: RiverNode[]) => {
    list.sort((a, b) => distance(a.river.at) - distance(b.river.at))
    list.forEach((n) => sort(n.children))
  }
  for (const node of nodes.values()) sort(node.children)
  return roots
}

/** True if `node` is above `other` in the joins chain, which would make a loop. */
function isAncestor(node: RiverNode, other: RiverNode, nodes: Map<string, RiverNode>): boolean {
  const seen = new Set<RiverNode>()
  for (let at: RiverNode | undefined = other; at && !seen.has(at); at = nodes.get(at.river.joins)) {
    if (at === node) return true
    seen.add(at)
  }
  return false
}

export interface RiverMatch {
  basin: AtlasBasin
  river: AtlasRiver
}

/** Rivers whose name contains the text, ignoring case and spaces: "sun koshi" finds "Sunkoshi". */
export function searchRivers(atlas: Atlas, text: string): RiverMatch[] {
  const squash = (s: string) => s.toLowerCase().replace(/[\s-]+/g, '')
  const needle = squash(text)
  if (!needle) return []
  return atlas.basins.flatMap((basin) =>
    basin.rivers.filter((river) => squash(river.name).includes(needle)).map((river) => ({ basin, river })),
  )
}

export interface Bounds {
  west: number
  east: number
  south: number
  north: number
}

const DMS = /(\d+)°\s*(\d+)['’]\s*(\d+(?:\.\d+)?)["”]/g

/**
 * Reads "Latitudes: 26°26'20" to 28°12'23" N; Longitudes: 85°23'11" to 88°12'06" E".
 * Returns null unless it finds exactly four degree-minute-second values.
 */
export function parseBounds(location: string): Bounds | null {
  const values = [...location.matchAll(DMS)].map(
    ([, d, m, s]) => Number(d) + Number(m) / 60 + Number(s) / 3600,
  )
  if (values.length !== 4) return null
  const [south, north, west, east] = values
  return { south, north, west, east }
}
