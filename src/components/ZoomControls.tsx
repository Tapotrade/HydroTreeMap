import type { MapZoom } from '../hooks/useMapZoom.ts'
import './ZoomControls.css'

export function ZoomControls({ zoom }: { zoom: MapZoom }) {
  return (
    <div className="zoom-controls" role="group" aria-label="Map zoom">
      <button type="button" onClick={zoom.zoomOut} disabled={!zoom.canZoomOut} aria-label="Zoom out">
        −
      </button>
      <button type="button" onClick={zoom.reset} aria-label="Reset zoom to 100%" title="Reset to 100%">
        {Math.round(zoom.zoom * 100)}%
      </button>
      <button type="button" onClick={zoom.zoomIn} disabled={!zoom.canZoomIn} aria-label="Zoom in">
        +
      </button>
    </div>
  )
}
