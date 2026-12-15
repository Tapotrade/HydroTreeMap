import { type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
      <ZoomableSheet
        key={sheet.page}
        src={pageImage(sheet.page)}
        alt={`Page ${sheet.page} of the River Basin Atlas of Nepal: ${name}, ${sheet.label.toLowerCase()}`}
      />
      <figcaption>
        <span>Page {sheet.page} of the atlas · double-click or Ctrl + scroll to zoom</span>
        <a href={pageImage(sheet.page)} target="_blank" rel="noreferrer">Open full size</a>
        <a href={pdfAt(sheet.page)} target="_blank" rel="noreferrer">Open in the PDF (36 MB)</a>
      </figcaption>
    </figure>
  )
}

/** Zoom steps, as multiples of the card's width. */
const ZOOMS = [1, 1.5, 2, 3, 4]

/**
 * One atlas page inside its card, zoomable without leaving the card: the + and − buttons,
 * a double-click (zooms in on that spot), or Ctrl + mouse wheel. When zoomed, drag with
 * the mouse or swipe on a touch screen to move around the page.
 */
function ZoomableSheet({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  // Where to scroll once the new size is drawn, so the spot being zoomed stays put.
  const pending = useRef<{ left: number; top: number } | null>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  /** Zooms to `next`, keeping the point `at` (relative to the frame; default its centre) still. */
  const zoomTo = (next: number, at?: { x: number; y: number }) => {
    const el = frame.current
    const target = Math.max(0, Math.min(ZOOMS.length - 1, next))
    if (!el || target === step) return
    const x = at?.x ?? el.clientWidth / 2
    const y = at?.y ?? el.clientHeight / 2
    const ratio = ZOOMS[target] / ZOOMS[step]
    pending.current = { left: (el.scrollLeft + x) * ratio - x, top: (el.scrollTop + y) * ratio - y }
    setStep(target)
  }

  useLayoutEffect(() => {
    const el = frame.current
    if (el && pending.current) {
      el.scrollLeft = pending.current.left
      el.scrollTop = pending.current.top
      pending.current = null
    }
  }, [step])

  // Ctrl + wheel (and a trackpad pinch, which browsers report the same way) zooms at the pointer.
  // Added by hand because React's wheel listener is passive and cannot stop the page zooming.
  const zoomRef = useRef(zoomTo)
  zoomRef.current = zoomTo
  const stepNow = useRef(step)
  stepNow.current = step
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return
      event.preventDefault()
      const box = el.getBoundingClientRect()
      zoomRef.current(stepNow.current + (event.deltaY < 0 ? 1 : -1), {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const el = frame.current
    if (!el || step === 0 || event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop }
    el.setPointerCapture(event.pointerId)
    setDragging(true)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = frame.current
    if (!el || !drag.current) return
    el.scrollLeft = drag.current.left - (event.clientX - drag.current.x)
    el.scrollTop = drag.current.top - (event.clientY - drag.current.y)
  }
  const endDrag = () => {
    drag.current = null
    setDragging(false)
  }

  const zoom = ZOOMS[step]
  return (
    <div className="sheet-viewer">
      <div
        ref={frame}
        className="sheet-frame"
        data-zoomed={step > 0}
        data-dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const at = { x: event.clientX - box.left, y: event.clientY - box.top }
          zoomTo(step === ZOOMS.length - 1 ? 0 : step + 1, at)
        }}
      >
        <img
          src={src}
          alt={alt}
          width={PAGE_IMAGE_SIZE.width}
          height={PAGE_IMAGE_SIZE.height}
          decoding="async"
          draggable={false}
          style={{ width: `${zoom * 100}%` }}
        />
      </div>
      <div className="sheet-zoom" role="group" aria-label="Zoom the page">
        <button type="button" onClick={() => zoomTo(step - 1)} disabled={step === 0} aria-label="Zoom out">−</button>
        <output aria-live="polite">{Math.round(zoom * 100)}%</output>
        <button type="button" onClick={() => zoomTo(step + 1)} disabled={step === ZOOMS.length - 1} aria-label="Zoom in">+</button>
        <button type="button" className="sheet-zoom-reset" onClick={() => zoomTo(0)} disabled={step === 0}>Fit</button>
      </div>
    </div>
  )
}
