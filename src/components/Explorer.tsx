import { useCallback, useMemo, useState } from 'react'
import { allBranches, branchKeysOf, buildTree } from '../data/buildTree.ts'
import { activeFilterCount, applyFilters, type Filters, NO_FILTERS } from '../data/filters.ts'
import type { LoadResult } from '../data/loadProvinces.ts'
import { normalise, searchProjects } from '../data/search.ts'
import type { Project } from '../data/types.ts'
import { DataWarnings } from './DataWarnings.tsx'
import { DetailPanel } from './DetailPanel.tsx'
import { SummaryBar } from './SummaryBar.tsx'
import { Toolbar } from './Toolbar.tsx'
import { TreeView } from './TreeView.tsx'

function toggled(set: ReadonlySet<string>, key: string): Set<string> {
  const next = new Set(set)
  if (!next.delete(key)) next.add(key)
  return next
}

export function Explorer({ data }: { data: LoadResult }) {
  // Data flow: all files -> filters -> full tree and totals -> search -> shown tree.
  const projects = useMemo(() => data.provinces.flatMap((p) => p.projects), [data])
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

  // Search results start fully open, so while searching we track what the user
  // closed. What was open before the search comes back when it is cleared.
  const [opened, setOpened] = useState<ReadonlySet<string>>(
    () => new Set(fullTree.map((basin) => basin.key)),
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

  return (
    <div className="app">
      <SummaryBar
        provinces={data.provinces.map((p) => p.province)}
        shown={filtered}
        forCategoryCounts={forCategoryCounts}
        allCount={projects.length}
        hiddenCategories={filters.hiddenCategories}
        onToggleCategory={toggleCategory}
      />
      <Toolbar
        query={query}
        onSearch={search}
        matchCount={searching ? matches.length : null}
        minMw={filters.minMw}
        onMinMw={(minMw) => setFilters((f) => ({ ...f, minMw }))}
        activeFilters={activeFilterCount(filters)}
        onClearFilters={() => setFilters(NO_FILTERS)}
        onExpandAll={expandAll}
        onCollapseAll={collapseAll}
      />
      <DataWarnings data={data} />
      <div className="workspace">
        <TreeView
          tree={shownTree}
          fullBranches={fullBranches}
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
    </div>
  )
}
