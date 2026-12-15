import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { type Branch, isUnverified, LEVEL_LABELS, LEVELS } from '../data/buildTree.ts'
import { categoryStyle } from '../data/categories.ts'
import type { Project } from '../data/types.ts'
import { formatCount, formatMw, formatProjects } from '../format.ts'

interface TreeProps {
  tree: Branch[]
  /** Branches of the filtered, unsearched tree: node totals stay the same during a search. */
  fullBranches: Map<string, Branch>
  searching: boolean
  /** Shown when nothing passes the filters and search. */
  emptyMessage: string
  isOpen: (key: string) => boolean
  onToggle: (key: string) => void
  selectedKey: string | null
  onSelect: (project: Project) => void
}

export function TreeView(props: TreeProps) {
  const map = useRef<HTMLElement>(null)
  const { zoom, zoomIn, zoomOut, reset, canZoomIn, canZoomOut } = useMapZoom(map)
  return (
    <div className="map-area">
      <main className="map" ref={map}>
        {/* CSS zoom, not a transform, so scrolling, pinned nodes and connectors still fit. */}
        <div className="zoom" style={{ zoom }}>
          <div className="columns" aria-hidden="true">
            {LEVELS.map((level) => (
              <span key={level} className={`column-${level}`}>{LEVEL_LABELS[level]}</span>
            ))}
            <span className="column-project">Project</span>
          </div>
          {props.tree.length === 0 ? (
            <p className="empty">{props.emptyMessage}</p>
          ) : (
            <ul className="roots">
              {props.tree.map((basin) => <BranchItem key={basin.key} branch={basin} {...props} />)}
            </ul>
          )}
        </div>
      </main>
      <div className="zoom-controls" role="group" aria-label="Map zoom">
        <button type="button" onClick={zoomOut} disabled={!canZoomOut} aria-label="Zoom out">−</button>
        <button type="button" onClick={reset} aria-label="Reset zoom to 100%" title="Reset to 100%">
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" onClick={zoomIn} disabled={!canZoomIn} aria-label="Zoom in">+</button>
      </div>
    </div>
  )
}

const ZOOM_STEPS = [0.4, 0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2]

/**
 * Zoom level for the map. Keeps the point at the middle of the view in place
 * when zooming, and lets trackpad pinch or Ctrl + mouse wheel zoom the map.
 */
function useMapZoom(map: RefObject<HTMLElement | null>) {
  const [step, setStep] = useState(ZOOM_STEPS.indexOf(1))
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
    reset: () => go(() => ZOOM_STEPS.indexOf(1)),
    canZoomIn: step < ZOOM_STEPS.length - 1,
    canZoomOut: step > 0,
  }
}

function BranchItem({ branch, ...props }: TreeProps & { branch: Branch }) {
  const open = props.isOpen(branch.key)
  const full = props.fullBranches.get(branch.key) ?? branch
  return (
    <li className={`level-${branch.level}`}>
      <button
        type="button"
        className="node branch"
        aria-expanded={open}
        data-branch={branch.key}
        onClick={() => props.onToggle(branch.key)}
      >
        <svg className="chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M4 2l4 4-4 4" />
        </svg>
        <span className="branch-text">
          <span className="sr-only">{LEVEL_LABELS[branch.level]}: </span>
          <span className="name">{branch.name}</span>
          {isUnverified(branch.name) && <span className="badge">unverified</span>}
          <span className="meta">
            <span>{formatProjects(full.count)}</span>
            <span>{formatMw(full.mw)} MW</span>
          </span>
          {props.searching && <span className="found">{formatCount(branch.count)} found</span>}
        </span>
      </button>
      {open && (
        <ul className="children">
          {branch.branches.map((child) => <BranchItem key={child.key} branch={child} {...props} />)}
          {branch.projects.map((project) => (
            <ProjectItem
              key={project.key}
              project={project}
              selected={project.key === props.selectedKey}
              onSelect={props.onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

interface ProjectItemProps {
  project: Project
  selected: boolean
  onSelect: (project: Project) => void
}

function ProjectItem({ project, selected, onSelect }: ProjectItemProps) {
  return (
    <li className="level-project">
      <button
        type="button"
        className="node project"
        style={categoryStyle(project.category)}
        aria-pressed={selected}
        data-project={project.key}
        onClick={() => onSelect(project)}
      >
        <span className="mw">
          <strong>{formatMw(project.mw)}</strong> MW
        </span>
        <span className="project-text">
          <span className="name">{project.project}</span>
          <span className="category">{project.category}</span>
          <span className="districts">{project.districts.join(', ')}</span>
          {project.flags && <span className="flag">{project.flags}</span>}
        </span>
      </button>
    </li>
  )
}
