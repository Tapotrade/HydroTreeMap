import type { RefObject } from 'react'
import { categoryStyle } from '../config/categories.ts'
import { type Branch, isUnverified, LEVEL_LABELS, LEVELS } from '../lib/buildTree.ts'
import { formatCount, formatMw, formatProjects } from '../lib/format.ts'
import type { Project } from '../lib/types.ts'
import './TreeView.css'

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

interface TreeViewProps extends TreeProps {
  /** The scrolling element, for the zoom controls in the toolbar. */
  mapRef: RefObject<HTMLElement | null>
  zoom: number
}

export function TreeView({ mapRef, zoom, ...props }: TreeViewProps) {
  return (
    <main className="map" ref={mapRef}>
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
  )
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
          {project.company && <span className="company">{project.company.name}</span>}
          {project.surveyLicense && (
            <span className="licence-date">Licence issued {project.surveyLicense.issued} BS</span>
          )}
          <span className="districts">{project.districts.join(', ')}</span>
          {project.flags && <span className="flag">{project.flags}</span>}
        </span>
      </button>
    </li>
  )
}
