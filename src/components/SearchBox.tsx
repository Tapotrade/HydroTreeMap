import { formatProjects } from '../lib/format.ts'

interface Props {
  query: string
  onSearch: (text: string) => void
  /** null when no search is active. */
  matchCount: number | null
}

export function SearchBox({ query, onSearch, matchCount }: Props) {
  return (
    <div className="search">
      <input
        type="search"
        aria-label="Search by project or river name"
        placeholder="Search project or river"
        value={query}
        onChange={(event) => onSearch(event.target.value)}
      />
      <p className="match-count" role="status">
        {matchCount !== null && `${formatProjects(matchCount)} found`}
      </p>
    </div>
  )
}
