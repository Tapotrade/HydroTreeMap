import { useState } from 'react'
import { PAGE_IMAGE_SIZE, pageImage, pdfAt } from '../config/atlasSource.ts'
import type { AtlasBasin } from '../lib/atlas.ts'

interface Sheet {
  page: number
  label: string
}

/** The atlas pages a basin's data came from. One page that holds two things gets one tab. */
export function sheetsOf(basin: AtlasBasin): Sheet[] {
  const { features, flowLine, riverSystem } = basin.atlasPages
  const sheets: Sheet[] = [{ page: features, label: basin.kind === 'Basin' ? 'Salient features' : 'Description' }]
  if (flowLine) sheets.push({ page: flowLine, label: 'Flow line diagram' })
  const same = sheets.find((s) => s.page === riverSystem)
  if (same) same.label += ' and river system'
  else sheets.push({ page: riverSystem, label: 'River system map' })
  return sheets
}

/** Shows the atlas's own pages for a basin, beside the map, to check the figures against. */
export function AtlasSheets({ basin }: { basin: AtlasBasin }) {
  const sheets = sheetsOf(basin)
  const [index, setIndex] = useState(0)
  const sheet = sheets[Math.min(index, sheets.length - 1)]
  const name = `${basin.name}${basin.kind === 'Basin' ? ' Basin' : ''}`

  return (
    <figure className="atlas-sheets">
      <div className="sheet-tabs" role="group" aria-label="Atlas pages">
        {sheets.map((s, i) => (
          <button
            key={s.page}
            type="button"
            className="sheet-tab"
            aria-pressed={s === sheet}
            onClick={() => setIndex(i)}
          >
            {s.label} <span>p. {s.page}</span>
          </button>
        ))}
      </div>
      <a className="sheet-frame" href={pageImage(sheet.page)} target="_blank" rel="noreferrer">
        <img
          key={sheet.page}
          src={pageImage(sheet.page)}
          alt={`Page ${sheet.page} of the River Basin Atlas of Nepal: ${name}, ${sheet.label.toLowerCase()}`}
          width={PAGE_IMAGE_SIZE.width}
          height={PAGE_IMAGE_SIZE.height}
          decoding="async"
        />
      </a>
      <figcaption>
        <span>Page {sheet.page} of the atlas, as printed</span>
        <a href={pageImage(sheet.page)} target="_blank" rel="noreferrer">Open full size</a>
        <a href={pdfAt(sheet.page)} target="_blank" rel="noreferrer">Open in the PDF (36 MB)</a>
      </figcaption>
    </figure>
  )
}
