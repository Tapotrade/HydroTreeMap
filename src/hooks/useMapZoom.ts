import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

const ZOOM_STEPS = [0.4, 0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2]
const DEFAULT_STEP = ZOOM_STEPS.indexOf(1)

export interface MapZoom {
  zoom: number
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
  canZoomIn: boolean
  canZoomOut: boolean
}

/**
 * Zoom level for the scrollable map element. Keeps the point at the middle of
 * the view in place when zooming, and lets trackpad pinch or Ctrl + mouse wheel
 * over the map zoom it instead of the whole page.
 */
export function useMapZoom(map: RefObject<HTMLElement | null>): MapZoom {
  const [step, setStep] = useState(DEFAULT_STEP)
  const zoom = ZOOM_STEPS[step]
  const centre = useRef<{ x: number; y: number; zoom: number } | null>(null)

  const go = useCallback(
    (next: (step: number) => number) =>
      setStep((current) => {
        const target = Math.min(ZOOM_STEPS.length - 1, Math.max(0, next(current)))
        const el = map.current
        if (el && target !== current) {
          centre.current = {
            x: el.scrollLeft + el.clientWidth / 2,
            y: el.scrollTop + el.clientHeight / 2,
            zoom: ZOOM_STEPS[current],
          }
        }
        return target
      }),
    [map],
  )

  // After the new zoom is laid out, scroll so the same point is back in the middle.
  useLayoutEffect(() => {
    const el = map.current
    const from = centre.current
    centre.current = null
    if (!el || !from) return
    const ratio = zoom / from.zoom
    el.scrollLeft = from.x * ratio - el.clientWidth / 2
    el.scrollTop = from.y * ratio - el.clientHeight / 2
  }, [zoom, map])

  useEffect(() => {
    const el = map.current
    if (!el) return
    let last = 0
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return // plain scrolling stays scrolling
      event.preventDefault() // otherwise the browser zooms the whole page
      const now = performance.now()
      if (now - last < 120) return // a pinch sends many events: one step per gesture tick
      last = now
      go((s) => s + (event.deltaY < 0 ? 1 : -1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [map, go])

  return {
    zoom,
    zoomIn: () => go((s) => s + 1),
    zoomOut: () => go((s) => s - 1),
    reset: () => go(() => DEFAULT_STEP),
    canZoomIn: step < ZOOM_STEPS.length - 1,
    canZoomOut: step > 0,
  }
}
