import { useCallback, useMemo, useRef, useState } from 'react'
import { allProvinces } from '../config/provinces.ts'
import { useMapZoom } from '../hooks/useMapZoom.ts'
import { allBranches, branchKeysOf, buildTree } from '../lib/buildTree.ts'
import { activeFilterCount, applyFilters, type Filters, NO_FILTERS } from '../lib/filters.ts'
import type { LoadResult } from '../lib/loadProvinces.ts'
import { normalise, searchProjects } from '../lib/search.ts'
import type { Project } from '../lib/types.ts'
import { CapacityFilter } from './CapacityFilter.tsx'
import { CategoryFilter } from './CategoryFilter.tsx'
import { DataWarnings } from './DataWarnings.tsx'
import { DetailPanel } from './DetailPanel.tsx'
import './Explorer.css'
import { Footer } from './Footer.tsx'
import { ProvinceFilter } from './ProvinceFilter.tsx'
import { SearchBox } from './SearchBox.tsx'
import { SummaryBar } from './SummaryBar.tsx'
import { Toolbar } from './Toolbar.tsx'
import { TreeView } from './TreeView.tsx'
import { ZoomControls } from './ZoomControls.tsx'

function toggled(set: ReadonlySet<string>, key: string): Set<string> {
  const next = new Set(set)
  if (!next.delete(key)) next.add(key)
  return next
}

/** Replays the button's click ripple (.btn.pressed in base.css), even on rapid repeat clicks. */
function pulse(button: HTMLElement) {
  button.classList.remove('pressed')
  void button.offsetWidth // force a reflow so the animation starts again
  button.classList.add('pressed')
  button.addEventListener('animationend', () => button.classList.remove('pressed'), { once: true })
}

export function Explorer({ data }: { data: LoadResult }) {
  // Data flow: all files -> filters -> full tree and totals -> search -> shown tree.
  const projects = useMemo(() => data.provinces.flatMap((p) => p.projects), [data])
  const withData = useMemo(() => new Set(data.provinces.map((p) => p.province)), [data])
  const provinceList = useMemo(() => allProvinces([...withData]), [withData])
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const filtered = useMemo(() => applyFilters(projects, filters), [projects, filters])
  const forCategoryCounts = useMemo(
    () => applyFilters(projects, { ...filters, hiddenCategories: [] }),
    [projects, filters],
  )
  const toggleCategory = (category: string) =>
    setFilters((f) => ({
      ...f,
      hiddenCategories: f.hiddenCategories.includes(category)
        ? f.hiddenCategories.filter((c) => c !== category)
        : [...f.hiddenCategories, category],
    }))
  const fullTree = useMemo(() => buildTree(filtered), [filtered])
  const fullBranches = useMemo(
    () => new Map(allBranches(fullTree).map((branch) => [branch.key, branch])),
    [fullTree],
  )

  const [query, setQuery] = useState('')
  const searching = normalise(query) !== ''
  const matches = useMemo(() => searchProjects(filtered, query), [filtered, query])
  const shownTree = useMemo(
    () => (searching ? buildTree(matches) : fullTree),
    [searching, matches, fullTree],
  )

  // Provinces with no file yet, listed under the map while all provinces are shown.
  const comingSoon =
    filters.province === '' && !searching ? provinceList.filter((name) => !withData.has(name)) : []

  // Search results start fully open, so while searching we track what the user
  // closed. What was open before the search comes back when it is cleared.
  const [opened, setOpened] = useState<ReadonlySet<string>>(
    // Provinces and their basins start open, so the basins show at once.
    () => new Set(fullTree.flatMap((province) => [province.key, ...province.branches.map((b) => b.key)])),
  )
  const [closedInSearch, setClosedInSearch] = useState<ReadonlySet<string>>(new Set())

  const isOpen = (key: string) => (searching ? !closedInSearch.has(key) : opened.has(key))
  const toggle = (key: string) =>
    searching
      ? setClosedInSearch((set) => toggled(set, key))
      : setOpened((set) => toggled(set, key))
  const expandAll = () =>
    searching ? setClosedInSearch(new Set()) : setOpened(new Set(fullBranches.keys()))
  const collapseAll = () =>
    searching ? setClosedInSearch(new Set(fullBranches.keys())) : setOpened(new Set())

  const search = (text: string) => {
    setQuery(text)
    setClosedInSearch(new Set())
  }

  const [selected, setSelected] = useState<Project | null>(null)
  const select = (project: Project) => {
    setSelected(project)
    // Keep the project in view after a search is cleared.
    setOpened((set) => new Set([...set, ...branchKeysOf(project)]))
  }
  const closePanel = useCallback(() => setSelected(null), [])
  // A project hidden by a filter also leaves the side panel.
  const shownSelected = selected && filtered.includes(selected) ? selected : null

  const mapRef = useRef<HTMLElement>(null)
  const zoom = useMapZoom(mapRef)
  const activeFilters = activeFilterCount(filters)

  return (
    <div className="app">
      <SummaryBar
        provinces={filters.province ? [filters.province] : data.provinces.map((p) => p.province)}
        sources={[...new Set(data.provinces.map((p) => p.source).filter(Boolean))]}
        shown={filtered}
        allCount={projects.length}
      />
      <Toolbar
        search={
          <SearchBox
            query={query}
            onSearch={search}
            matchCount={searching ? matches.length : null}
          />
        }
        view={
          <>
            <button type="button" className="btn" onClick={(e) => { pulse(e.currentTarget); expandAll(); }}>Expand all</button>
            <button type="button" className="btn" onClick={(e) => { pulse(e.currentTarget); collapseAll(); }}>Collapse all</button>
            <ZoomControls zoom={zoom} />
          </>
        }
        filters={
          <>
            <ProvinceFilter
              provinces={provinceList}
              withData={withData}
              value={filters.province}
              onChange={(province) => setFilters((f) => ({ ...f, province }))}
            />
            <CategoryFilter
              projects={forCategoryCounts}
              hiddenCategories={filters.hiddenCategories}
              onToggle={toggleCategory}
            />
            <CapacityFilter
              minMw={filters.minMw}
              onChange={(minMw) => setFilters((f) => ({ ...f, minMw }))}
            />
            {activeFilters > 0 && (
              <button type="button" className="btn clear-filters" onClick={() => setFilters(NO_FILTERS)}>
                Clear filters
              </button>
            )}
          </>
        }
        activeFilters={activeFilters}
      />
      <DataWarnings data={data} />
      <div className="workspace">
        <TreeView
          mapRef={mapRef}
          zoom={zoom.zoom}
          tree={shownTree}
          fullBranches={fullBranches}
          comingSoon={comingSoon}
          searching={searching}
          emptyMessage={
            filtered.length === 0
              ? 'No projects match the filters. Tick more categories or choose a lower capacity.'
              : 'No project or river has that name. Try a shorter part of it, such as “Hewa”.'
          }
          isOpen={isOpen}
          onToggle={toggle}
          selectedKey={shownSelected?.key ?? null}
          onSelect={select}
        />
        {shownSelected && (
          <DetailPanel key={shownSelected.key} project={shownSelected} onClose={closePanel} />
        )}
      </div>
      <Footer />
    </div>
  )
}
