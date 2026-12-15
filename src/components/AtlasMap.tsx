import { useMemo } from 'react'
import { APPROX_CENTRES, BOUNDS_OVERRIDES, LABEL_SIDE, NEPAL_OUTLINE } from '../config/atlasMap.ts'
import { type AtlasBasin, type Bounds, parseBounds, slugOf } from '../lib/atlas.ts'

/** Plain equirectangular projection, squeezed east-west for Nepal's latitude. */
const SCALE = 100
const X_SQUEEZE = Math.cos((28.3 * Math.PI) / 180)
const WEST = 79.85
const NORTH = 30.65
const x = (lon: number) => (lon - WEST) * SCALE * X_SQUEEZE
const y = (lat: number) => (NORTH - lat) * SCALE
const WIDTH = x(88.8)
const HEIGHT = y(26.1)

interface Placed {
  basin: AtlasBasin
  centre: [number, number]
  bounds: Bounds | null
  /** Why the position is not the atlas's own figure, if it is not. */
  approx: string | null
}

function place(basin: AtlasBasin): Placed | null {
  const override = BOUNDS_OVERRIDES[basin.name]
  const location = basin.features.find(([label]) => label === 'Basin location')?.[1] ?? ''
  const bounds = override?.bounds ?? parseBounds(location)
  if (bounds) {
    return {
      basin,
      bounds,
      centre: [(bounds.west + bounds.east) / 2, (bounds.south + bounds.north) / 2],
      approx: override?.reason ?? null,
    }
  }
  const centre = APPROX_CENTRES[basin.name]
  if (!centre) return null
  return { basin, bounds: null, centre, approx: 'The atlas gives no coordinates; placed by hand from its description.' }
}

/** Short map label: "Southern Block 2A" would crowd the Terai, so it becomes "SB 2A". */
const shortName = (name: string) => name.replace('Southern Block ', 'SB ')

const LABEL_OFFSET = { right: [10, 4], left: [-10, 4], above: [0, -10], below: [0, 17] } as const
const LABEL_ANCHOR = { right: 'start', left: 'end', above: 'middle', below: 'middle' } as const

interface Props {
  basins: AtlasBasin[]
  current: AtlasBasin
}

/** A sketch map of Nepal with a dot per basin. The current basin's extent is outlined. */
export function AtlasMap({ basins, current }: Props) {
  const placed = useMemo(() => basins.map(place).filter((p): p is Placed => p !== null), [basins])
  const here = placed.find((p) => p.basin === current)
  const outline = NEPAL_OUTLINE.map(([lon, lat]) => `${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ')

  return (
    <figure className="atlas-map">
      <svg viewBox={`0 0 ${WIDTH.toFixed(0)} ${HEIGHT.toFixed(0)}`} role="group" aria-label="Map of Nepal with each basin marked">
        <polygon className="map-nepal" points={outline} />
        <text className="map-compass" x={x(80.2)} y={y(26.45)}>INDIA</text>
        <text className="map-compass" x={x(85.6)} y={y(29.9)}>CHINA</text>
        {here?.bounds && (
          <rect
            className="map-extent"
            x={x(here.bounds.west)}
            y={y(here.bounds.north)}
            width={x(here.bounds.east) - x(here.bounds.west)}
            height={y(here.bounds.south) - y(here.bounds.north)}
          />
        )}
        {placed.map(({ basin, centre: [lon, lat], approx }) => {
          const side = LABEL_SIDE[basin.name] ?? 'right'
          const [dx, dy] = LABEL_OFFSET[side]
          const block = basin.kind === 'Southern Block'
          return (
            <a
              key={basin.name}
              href={`#atlas/${slugOf(basin.name)}`}
              className="map-pin"
              aria-current={basin === current ? 'page' : undefined}
              aria-label={`${basin.name}${block ? '' : ' Basin'}${approx ? ', approximate position' : ''}`}
            >
              <title>{`${basin.name}${block ? '' : ' Basin'} · ${basin.rivers.length} rivers${approx ? `\n${approx}` : ''}`}</title>
              {block ? (
                <rect className="pin-dot block" x={x(lon) - 5} y={y(lat) - 5} width={10} height={10} />
              ) : (
                <circle className="pin-dot" cx={x(lon)} cy={y(lat)} r={7} />
              )}
              {approx && <circle className="pin-approx" cx={x(lon)} cy={y(lat)} r={12} />}
              <text x={x(lon) + dx} y={y(lat) + dy} textAnchor={LABEL_ANCHOR[side]}>{shortName(basin.name)}</text>
            </a>
          )
        })}
      </svg>
      <figcaption>
        <span><svg width="14" height="14" aria-hidden="true"><circle className="pin-dot" cx="7" cy="7" r="5" /></svg> River basin</span>
        <span><svg width="14" height="14" aria-hidden="true"><rect className="pin-dot block" x="2" y="2" width="10" height="10" /></svg> Southern Block (SB)</span>
        <span><svg width="22" height="14" aria-hidden="true"><rect className="map-extent" x="1" y="1" width="20" height="12" /></svg> Extent of the selected basin, from the atlas's latitudes and longitudes</span>
        <span><svg width="14" height="14" aria-hidden="true"><circle className="pin-approx" cx="7" cy="7" r="5.5" /></svg> Position approximate</span>
        <span className="map-caveat">A sketch: the border is simplified and dots mark the middle of each basin's extent. Click a basin to open it.</span>
      </figcaption>
    </figure>
  )
}
