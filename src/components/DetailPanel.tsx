import { type ReactNode, useEffect, useRef } from 'react'
import { isUnverified } from '../lib/buildTree.ts'
import { categoryStyle } from '../config/categories.ts'
import type { Project } from '../lib/types.ts'
import { formatMw } from '../lib/format.ts'
import './DetailPanel.css'

interface Props {
  project: Project
  onClose: () => void
}

export function DetailPanel({ project, onClose }: Props) {
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    const node = document.querySelector<HTMLElement>(`[data-project="${CSS.escape(project.key)}"]`)
    // Opening the panel narrows the map, which can push the clicked project out of view.
    node?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    panel.current?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const current = panel.current
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      // Return keyboard focus to the project, unless the user already moved on.
      if (document.activeElement === document.body || current?.contains(document.activeElement)) {
        node?.focus({ preventScroll: true })
      }
    }
  }, [project, onClose])

  return (
    <aside
      ref={panel}
      className="panel"
      tabIndex={-1}
      aria-label="Project details"
      style={categoryStyle(project.category)}
    >
      <div className="panel-header">
        <h2>{project.project}</h2>
        <button type="button" className="btn" onClick={onClose}>Close</button>
      </div>
      <div className="panel-body">
        <p className="panel-lead">
          <span className="mw"><strong>{formatMw(project.mw)}</strong> MW</span>
          <span>{project.category}</span>
        </p>
        {project.flags && <p className="flag">{project.flags}</p>}
        {project.company && (
          <section className="panel-section" aria-labelledby="company-heading">
            <h3 id="company-heading">Company</h3>
            <dl>
              <Field label={project.company.role}>{project.company.name}</Field>
              <Field label="Source">
                <a href={project.company.source} target="_blank" rel="noreferrer">
                  {sourceLabel(project.company.source)}
                </a>
              </Field>
            </dl>
          </section>
        )}
        {project.surveyLicense ? (
          <section className="panel-section" aria-labelledby="licence-heading">
            <h3 id="licence-heading">Survey licence (DoED)</h3>
            <dl>
              <Field label="Issued (BS)">{project.surveyLicense.issued}</Field>
              <Field label="Valid until (BS)">{project.surveyLicense.validUntil}</Field>
              <Field label="Licence number">{project.surveyLicense.number}</Field>
              <Field label="Promoter">{project.surveyLicense.promoter}</Field>
            </dl>
          </section>
        ) : (
          project.category === 'Survey License' && (
            <p className="panel-note">
              No survey licence details: this project was not found in the DoED lists for 2080–2083 BS.
            </p>
          )
        )}
        <h3 className="panel-subheading">Project</h3>
        <dl>
          <Field label="Basin">{project.basin}</Field>
          <Field label="Sub-basin">
            {project.subBasin}
            {isUnverified(project.subBasin) && <span className="badge">unverified</span>}
          </Field>
          <Field label="River">{project.river}</Field>
          <Field label="River as given">{project.riverAsGiven}</Field>
          <Field label="Districts">{project.districts.join(', ')}</Field>
          <Field label="Local level">{project.localLevel}</Field>
          <Field label="Province">{project.province}</Field>
          <Field label="Flags">{project.flags || 'None'}</Field>
          <Field label="Record">{project.id} in {project.file}</Field>
        </dl>
      </div>
    </aside>
  )
}

/** Shows the site's name rather than a long URL. */
function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children || 'Not given'}</dd>
    </div>
  )
}
