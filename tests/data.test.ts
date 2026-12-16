import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { allProvinces } from '../src/config/provinces.ts'
import { allBranches, buildTree, isUnverified } from '../src/lib/buildTree.ts'
import { applyFilters, NO_FILTERS } from '../src/lib/filters.ts'
import { findCrossFileRepeats, parseProvince } from '../src/lib/parseProvince.ts'
import { searchProjects } from '../src/lib/search.ts'
import type { ProjectRecord } from '../src/lib/types.ts'

const DATA = new URL('../data/', import.meta.url)
const files = readdirSync(DATA).filter((name) => name.endsWith('-projects.json'))
const read = (file: string): { projects: ProjectRecord[] } =>
  JSON.parse(readFileSync(new URL(file, DATA), 'utf8'))
/** Adds MW as whole kW, so the expected sums carry no floating-point error. */
const kw = (records: { mw: number }[]) => records.reduce((sum, r) => sum + Math.round(r.mw * 1000), 0)

test('province order is stable regardless of file discovery order', () => {
  assert.deepEqual(allProvinces(['Bagmati', 'Madhesh', 'Koshi']).slice(0, 3), [
    'Koshi',
    'Madhesh',
    'Bagmati',
  ])
})

for (const file of files) {
  const raw = read(file).projects
  const parsed = parseProvince(file, read(file))

  test(`${file}: every record is used, unchanged`, () => {
    assert.deepEqual(parsed.problems, [])
    assert.deepEqual(parsed.projects.map(({ key: _k, file: _f, fileProvince: _p, ...record }) => record), raw)
  })

  test(`${file}: every branch total matches the raw records`, () => {
    const tree = buildTree(parsed.projects)
    assert.deepEqual(tree.map((b) => b.name), [parsed.province], 'one province per file')
    assert.equal(tree.reduce((sum, b) => sum + b.count, 0), raw.length)
    for (const branch of allBranches(tree)) {
      const [province, basin, subBasin, river] = JSON.parse(branch.key)
      assert.equal(province, parsed.province, branch.key)
      const members = raw.filter(
        (r) =>
          (basin === undefined || r.basin === basin) &&
          (subBasin === undefined || r.subBasin === subBasin) &&
          (river === undefined || r.river === river),
      )
      assert.equal(branch.count, members.length, branch.key)
      assert.equal(Math.round(branch.mw * 1000), kw(members), branch.key)
    }
  })
}

const sample = read('koshi-projects.json').projects

test('two files of one province share basins without clashing ids, and repeats are reported', () => {
  const a = parseProvince('a-projects.json', { province: 'Koshi', projects: sample.slice(0, 3) })
  const b = parseProvince('b-projects.json', {
    province: 'Koshi',
    projects: [sample[0], { ...sample[1], id: 2, project: 'Somewhere else' }],
  })
  const all = [...a.projects, ...b.projects]
  assert.equal(new Set(all.map((p) => p.key)).size, 5)
  assert.equal(buildTree(all)[0].count, 5)
  assert.deepEqual(findCrossFileRepeats(all).map((p) => p.key), [`b-projects.json:${sample[0].id}`])
})

test('provinces come from the file, are the first level, and can be filtered', () => {
  const koshi = parseProvince('koshi-projects.json', { province: 'Koshi', projects: sample.slice(0, 2) })
  // A record's own province can name two; the file decides where it is listed.
  const bagmati = parseProvince('bagmati-projects.json', {
    province: 'Bagmati',
    projects: [{ ...sample[2], id: 1, province: 'Koshi; Bagmati' }],
  })
  const all = [...koshi.projects, ...bagmati.projects]
  assert.deepEqual(buildTree(all).map((b) => [b.name, b.count]), [['Koshi', 2], ['Bagmati', 1]])
  assert.deepEqual(applyFilters(all, { ...NO_FILTERS, province: 'Bagmati' }), bagmati.projects)
})

test('unusable records are reported, not repaired', () => {
  const bad = { ...sample[1], mw: '54' }
  const result = parseProvince('x-projects.json', { projects: [sample[0], bad] })
  assert.equal(result.projects.length, 1)
  assert.deepEqual(result.problems, ['Record 2 has no numeric "mw"'])
})

test('search ignores case and matches project or river', () => {
  const { projects } = parseProvince('x-projects.json', { projects: sample })
  const found = searchProjects(projects, '  APSUWA ')
  assert.ok(found.length > 0 && found.length < projects.length)
  assert.equal(searchProjects(projects, 'zzzz').length, 0)
})

test('companies: role follows the category, and search finds them', () => {
  const withCompany = files.flatMap((file) => read(file).projects).filter((r) => r.company)
  for (const r of withCompany) {
    const expected = r.category.startsWith('Application') ? 'Applicant' : 'Developer'
    assert.equal(r.company!.role, expected, `${r.project}: role`)
  }
  const { projects } = parseProvince('x-projects.json', { projects: sample })
  const named = projects.find((p) => p.company)
  if (named) assert.ok(searchProjects(projects, named.company!.name).includes(named))
  const bad = { ...sample[0], company: { name: 'X', role: 'Developer', source: 'IPPAN' } }
  assert.deepEqual(parseProvince('x-projects.json', { projects: [bad] }).problems, [
    'Record 1 has a "company.source" that is not a web link',
  ])
})

test('filters: unticked categories and "more than" capacity', () => {
  const { projects } = parseProvince('x-projects.json', { projects: sample })
  assert.deepEqual(applyFilters(projects, NO_FILTERS), projects)
  const noOperation = applyFilters(projects, { ...NO_FILTERS, hiddenCategories: ['Operation'] })
  assert.equal(noOperation.length, sample.filter((r) => r.category !== 'Operation').length)
  const over5 = applyFilters(projects, { ...NO_FILTERS, minMw: 5 })
  assert.equal(over5.length, sample.filter((r) => r.mw > 5).length)
  assert.ok(over5.every((p) => p.mw !== 5), 'exactly 5 MW is not "more than 5 MW"')
})

test('only names that say so are unverified', () => {
  assert.ok(isUnverified('Khotang rivers (drainage unverified)'))
  assert.ok(!isUnverified('Arun'))
})
