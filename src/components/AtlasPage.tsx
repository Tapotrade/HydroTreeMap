import { useEffect, useMemo, useState } from 'react'
import data from '../../data/river-atlas.json'
import { type Atlas, type AtlasBasin, type RiverNode, riverTree, searchRivers, slugOf } from '../lib/atlas.ts'
import { AtlasMap } from './AtlasMap.tsx'
import './AtlasPage.css'
import { AtlasSheets } from './AtlasSheets.tsx'
import './SummaryBar.css'
import { Footer } from './Footer.tsx'

const atlas = data as unknown as Atlas

/** The River Basin Atlas page, at #atlas. `slug` picks a basin, e.g. "koshi" from #atlas/koshi. */
export default function AtlasPage({ slug }: { slug: string }) {
  const basin = atlas.basins.find((b) => slugOf(b.name) === slug) ?? atlas.basins[0]
  const [query, setQuery] = useState('')
  const matches = useMemo(() => searchRivers(atlas, query), [query])

  useEffect(() => {
    document.title = `${basin.name} · River Basin Atlas · HydroTreeMap`
    return () => { document.title = 'HydroTreeMap' }
  }, [basin])

  const riverCount = atlas.basins.reduce((sum, b) => sum + b.rivers.length, 0)

  return (
    <div className="atlas-page">
      <header className="summary">
        <div className="brand">
          <h1>River Basin Atlas of Nepal</h1>
          <p>{atlas.basins.length} basins and blocks · {riverCount} rivers · {atlas.source.publisher}</p>
        </div>
        <nav className="header-actions" aria-label="Explore more">
          <a className="header-link header-link-secondary" href="#electricity">Electricity guide</a>
          <a className="header-link" href="#">← Back to project map</a>
        </nav>
      </header>

      <div className="atlas-body">
        <nav className="atlas-nav" aria-label="Basins">
          <label className="atlas-search">
            <span className="field-label">Find a river</span>
            <input
              type="search"
              value={query}
              placeholder="e.g. Tamor"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {query.trim() !== '' ? (
            <ul className="atlas-results" aria-live="polite">
              {matches.length === 0 && <li className="atlas-empty">No river has that name.</li>}
              {matches.map(({ basin: b, river }) => (
                <li key={`${b.name}/${river.name}`}>
                  <a href={`#atlas/${slugOf(b.name)}`} onClick={() => setQuery('')}>
                    <strong>{river.name}</strong>
                    <span>{b.name}{b.kind === 'Basin' ? ' Basin' : ''}{river.joins && ` · joins ${river.joins}`}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            (['Basin', 'Southern Block'] as const).map((kind) => (
              <div key={kind}>
                <h2 className="atlas-nav-heading">{kind === 'Basin' ? 'River basins' : 'Southern blocks'}</h2>
                <ul>
                  {atlas.basins.filter((b) => b.kind === kind).map((b) => (
                    <li key={b.name}>
                      <a href={`#atlas/${slugOf(b.name)}`} aria-current={b === basin ? 'page' : undefined}>
                        {b.name}
                        <span>{b.rivers.length}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </nav>

        <main className="atlas-main">
          <div className="atlas-top">
            <AtlasMap basins={atlas.basins} current={basin} />
            <AtlasSheets key={basin.name} basin={basin} />
          </div>
          <BasinView key={basin.name} basin={basin} />
          <p className="atlas-source">
            <strong>Source:</strong> {atlas.source.title}, {atlas.source.publisher}. {atlas.source.note}{' '}
            {atlas.source.disclaimer}
          </p>
        </main>
      </div>
      <Footer />
    </div>
  )
}

function BasinView({ basin }: { basin: AtlasBasin }) {
  const tree = useMemo(() => riverTree(basin.rivers), [basin])
  const pages = [
    `${basin.kind === 'Basin' ? 'salient features' : 'description'} p. ${basin.atlasPages.features}`,
    basin.atlasPages.flowLine && `flow line diagram p. ${basin.atlasPages.flowLine}`,
    `river system map p. ${basin.atlasPages.riverSystem}`,
  ].filter(Boolean)

  return (
    <article>
      <header className="basin-head">
        <h2>{basin.name}{basin.kind === 'Basin' && ' Basin'}</h2>
        <p>
          {basin.mainRiver}
          {basin.totalArea && <> · total area {basin.totalArea}</>}
        </p>
        <p className="basin-pages">Atlas pages: {pages.join(', ')}</p>
      </header>

      {basin.notes.length > 0 && (
        <ul className="basin-notes" aria-label="Notes on the source">
          {basin.notes.map((note) => <li key={note} className="flag">{note}</li>)}
        </ul>
      )}

      <div className="basin-grid">
        <section aria-labelledby="rivers-h">
          <h3 id="rivers-h">Rivers and tributaries</h3>
          <p className="section-hint">
            Each river sits under the one it flows into, in downstream order. “Joins at” is the
            distance along that river, as printed.
          </p>
          <ul className="river-tree">
            {tree.map((node) => <RiverItem key={node.river.name} node={node} />)}
          </ul>
        </section>

        <div className="basin-side">
          <section aria-labelledby="features-h">
            <h3 id="features-h">{basin.kind === 'Basin' ? 'Salient features' : 'Key facts'}</h3>
            <dl className="features">
              {basin.features.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value || '—'}</dd>
                </div>
              ))}
            </dl>
          </section>

          {basin.subBasins.length > 0 && (
            <section aria-labelledby="sub-h">
              <h3 id="sub-h">Sub-basins</h3>
              <ul className="chips">{basin.subBasins.map((s) => <li key={s}>{s}</li>)}</ul>
            </section>
          )}

          {basin.landmarks.length > 0 && (
            <section aria-labelledby="landmarks-h">
              <h3 id="landmarks-h">On the main river</h3>
              <ul className="plain-list">{basin.landmarks.map((l) => <li key={l}>{l}</li>)}</ul>
            </section>
          )}

          {basin.stations.length > 0 && (
            <section aria-labelledby="stations-h">
              <h3 id="stations-h">Hydrological stations on the diagram</h3>
              <ul className="plain-list">{basin.stations.map((s) => <li key={s}>{s}</li>)}</ul>
            </section>
          )}
        </div>
      </div>
    </article>
  )
}

function RiverItem({ node }: { node: RiverNode }) {
  const { river, children } = node
  const facts = [
    river.length && ['Length', river.length],
    river.tableLength && ['Length in table', river.tableLength],
    river.area && ['Catchment', river.area],
    river.at && ['Joins at', river.at],
    river.china && ['In China', river.china],
  ].filter(Boolean) as [string, string][]
  return (
    <li>
      <div className="river">
        <span className="river-name">
          {river.name}
          {river.side && <span className="badge">from {river.side}</span>}
        </span>
        {facts.length > 0 && (
          <dl className="river-facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
        {river.note && <p className="river-note">{river.note}</p>}
      </div>
      {children.length > 0 && (
        <ul>{children.map((child) => <RiverItem key={child.river.name} node={child} />)}</ul>
      )}
    </li>
  )
}
