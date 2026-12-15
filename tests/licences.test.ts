import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import type { ProjectRecord } from '../src/lib/types.ts'

// Checks every surveyLicense in data/*-projects.json against the DoED lists in source/*.html
// (Google Sheets pages, one per year). Skipped when the source folder is not present.
const SOURCE = new URL('../source/', import.meta.url)
const DATA = new URL('../data/', import.meta.url)

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()

function readLicences(): Record<string, string>[] {
  return readdirSync(SOURCE).filter((f) => f.endsWith('.html')).flatMap((f) => {
    const body = readFileSync(new URL(f, SOURCE), 'utf8').split('<tbody>')[1] ?? ''
    const rows = body.split(/<tr[^>]*>/).slice(1)
      .map((tr) => [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => decode(m[1])))
      .filter((cells) => cells.length > 0)
    const h = rows.findIndex((r) => r[0] === 'S No')
    return rows.slice(h + 1)
      .filter((r) => r.length === rows[h].length && /^\d+$/.test(r[0]))
      .map((r) => Object.fromEntries(rows[h].map((k, i) => [k, r[i]])))
  })
}

test('every survey licence in the data is copied exactly from the DoED lists', { skip: !existsSync(SOURCE) }, () => {
  const byNumber = new Map(readLicences().map((l) => [l['Lic No'], l]))
  assert.ok(byNumber.size > 0, 'no licence rows found in source/')
  let checked = 0
  for (const file of readdirSync(DATA).filter((n) => n.endsWith('-projects.json'))) {
    const projects: ProjectRecord[] = JSON.parse(readFileSync(new URL(file, DATA), 'utf8')).projects
    for (const p of projects.filter((x) => x.surveyLicense)) {
      const licence = p.surveyLicense!
      const row = byNumber.get(licence.number)
      assert.ok(row, `${file} #${p.id}: licence ${licence.number} is not in source/`)
      assert.equal(licence.issued, row['Issue Date (BS)'], `#${p.id} issue date`)
      assert.equal(licence.validUntil, row['Validity (BS)'], `#${p.id} validity`)
      assert.equal(licence.promoter, row['Promoter / Company'], `#${p.id} promoter`)
      assert.equal(p.project, row.Project, `#${p.id} name differs from licence ${licence.number}`)
      assert.equal(p.mw, Number(row['Capacity (MW)']), `#${p.id} MW differs from licence ${licence.number}`)
      checked++
    }
  }
  assert.equal(new Set(projectsWithLicence().map((p) => p.surveyLicense!.number)).size, checked, 'a licence is used twice')
})

function projectsWithLicence(): ProjectRecord[] {
  return readdirSync(DATA).filter((n) => n.endsWith('-projects.json'))
    .flatMap((f) => (JSON.parse(readFileSync(new URL(f, DATA), 'utf8')).projects as ProjectRecord[]))
    .filter((p) => p.surveyLicense)
}
