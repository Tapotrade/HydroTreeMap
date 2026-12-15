import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { type Atlas, riverTree, searchRivers, slugOf } from '../src/lib/atlas.ts'
import { ATLAS_PDF, pageImage, pdfAt } from '../src/config/atlasSource.ts'

const atlas: Atlas = JSON.parse(readFileSync(new URL('../data/river-atlas.json', import.meta.url), 'utf8'))
const count = (nodes: ReturnType<typeof riverTree>): number =>
  nodes.reduce((sum, n) => sum + 1 + count(n.children), 0)

test('atlas: every basin has a unique link and a river list', () => {
  const slugs = atlas.basins.map((b) => slugOf(b.name))
  assert.equal(new Set(slugs).size, slugs.length)
  for (const basin of atlas.basins) {
    assert.ok(basin.rivers.length > 0, basin.name)
    assert.ok(basin.features.every((row) => row.length === 2), `${basin.name}: features are label/value pairs`)
  }
})

test('atlas: the river tree shows every river exactly once', () => {
  for (const basin of atlas.basins) {
    const names = basin.rivers.map((r) => r.name)
    assert.equal(new Set(names).size, names.length, `${basin.name}: repeated river name`)
    assert.equal(count(riverTree(basin.rivers)), basin.rivers.length, basin.name)
  }
})

test('atlas: every river named in "joins" is in the same basin', () => {
  for (const basin of atlas.basins) {
    const names = new Set(basin.rivers.map((r) => r.name))
    for (const r of basin.rivers) {
      if (r.joins) assert.ok(names.has(r.joins), `${basin.name}: ${r.name} joins unknown ${r.joins}`)
    }
  }
})

test('atlas: tributaries are in downstream order and a loop cannot hide a river', () => {
  const tree = riverTree([
    { name: 'Main', length: '', area: '', joins: '', at: '' },
    { name: 'Lower', length: '', area: '', joins: 'Main', at: '20 km' },
    { name: 'Upper', length: '', area: '', joins: 'Main', at: 'about 5 km' },
    { name: 'A', length: '', area: '', joins: 'B', at: '' },
    { name: 'B', length: '', area: '', joins: 'A', at: '' },
  ])
  assert.deepEqual(tree[0].children.map((n) => n.river.name), ['Upper', 'Lower'])
  assert.equal(count(tree), 5)
})

test('atlas: search ignores case and spaces', () => {
  const found = searchRivers(atlas, 'sun KOSHI')
  assert.ok(found.some((m) => m.river.name === 'Sunkoshi' && m.basin.name === 'Koshi'))
  assert.deepEqual(searchRivers(atlas, '   '), [])
})

test('atlas map: every basin and block gets a place, inside Nepal\'s extremes', async () => {
  const { BOUNDS_OVERRIDES, APPROX_CENTRES } = await import('../src/config/atlasMap.ts')
  const { parseBounds } = await import('../src/lib/atlas.ts')
  for (const basin of atlas.basins) {
    const location = basin.features.find(([label]) => label === 'Basin location')?.[1] ?? ''
    const bounds = BOUNDS_OVERRIDES[basin.name]?.bounds ?? parseBounds(location)
    const centre = bounds
      ? [(bounds.west + bounds.east) / 2, (bounds.south + bounds.north) / 2]
      : APPROX_CENTRES[basin.name]
    assert.ok(centre, `${basin.name} has no place on the map`)
    const [lon, lat] = centre
    assert.ok(lon > 80 && lon < 88.3 && lat > 26.3 && lat < 30.5, `${basin.name} is outside Nepal: ${centre}`)
  }
  assert.deepEqual(parseBounds('Latitudes: 26°26\'20" to 28°12\'23" N; Longitudes: 85°23\'11" to 88°12\'06" E'), {
    south: 26 + 26 / 60 + 20 / 3600, north: 28 + 12 / 60 + 23 / 3600,
    west: 85 + 23 / 60 + 11 / 3600, east: 88 + 12 / 60 + 6 / 3600,
  })
})

test('atlas: every page a basin cites has its picture, and the PDF is there', () => {
  for (const basin of atlas.basins) {
    for (const page of Object.values(basin.atlasPages)) {
      if (page === null) continue
      const file = new URL(`../public/${pageImage(page)}`, import.meta.url)
      assert.ok(existsSync(file), `${basin.name}: no picture for page ${page}`)
    }
  }
  assert.ok(existsSync(new URL(`../public/${ATLAS_PDF}`, import.meta.url)), 'the atlas PDF is missing')
  assert.equal(pdfAt(25), `${ATLAS_PDF}#page=33`)
})
