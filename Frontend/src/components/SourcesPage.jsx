import { useState, useMemo } from 'react'
import { ArrowLeft } from 'lucide-react'
import SourceListItem from './SourceListItem'
import SourceDetailPanel from './SourceDetailPanel'

export default function SourcesPage({
  sources = [],
  onBackToResults,
  onBackToSummary,
}) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  const formattedSources = useMemo(
    () =>
      sources.map((source) => ({
        id: source.id,
        name: source.name,
        icon: source.type === 'Research Paper' ? 'brain' : 'github',
        iconStyle:
          source.type === 'Research Paper'
            ? 'bg-[var(--pastel-blue)] text-[var(--ink)]'
            : 'bg-[var(--pastel-lime)] text-[var(--ink)]',
        badge: source.type || 'GitHub',
        summary:
          source.solution ||
          source.description ||
          'No description available.',
        detail: {
          website: source.sourceUrl || '',
          sourceUrl: source.sourceUrl || '',
          description: source.description || '',
          fullDescription:
            source.description ||
            source.solution ||
            'No description available.',
          capabilities: source.capabilities || [],
          whatItDoes: source.whatItDoes || [],
          relevance:
            source.problem ||
            'This project is related to the problem being analyzed.',
          type: source.type,
          similarity: source.similarity || null,
          lastAccessed: 'Just now',
        },
      })),
    [sources],
  )

  const filters = [
    { key: 'all', label: 'All sources' },
    { key: 'github', label: 'GitHub' },
    { key: 'brain', label: 'Research papers' },
  ]

  const filteredSources = useMemo(() => {
    if (activeFilter === 'all') {
      return formattedSources
    }
    return formattedSources.filter((source) => source.icon === activeFilter)
  }, [activeFilter, formattedSources])

  const selectedSource =
    formattedSources.find((source) => source.id === selectedId) ??
    filteredSources[0] ??
    null

  const countFor = (key) => {
    if (key === 'all') return formattedSources.length
    return formattedSources.filter((source) => source.icon === key).length
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pt-2">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResults}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--ink)]" />
          <span>Back to results</span>
        </button>

        {onBackToSummary && (
          <button
            type="button"
            onClick={onBackToSummary}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
          >
            <span>Back to summary</span>
          </button>
        )}
      </div>

      {/* Title */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)]">
          Similar existing solutions
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Inspect each discovered GitHub project and academic publication side by side.
        </p>
      </div>

      {/* Filters */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--card-shadow)]">
        {filters.map(({ key, label }) => {
          const isActive = key === activeFilter

          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shadow-sm'
                  : 'text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--ink)]'
              }`}
            >
              {label} ({countFor(key)})
            </button>
          )
        })}
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-3">
          {filteredSources.length > 0 ? (
            filteredSources.map((source) => (
              <SourceListItem
                key={source.id}
                source={source}
                active={source.id === selectedSource?.id}
                onClick={() => setSelectedId(source.id)}
              />
            ))
          ) : (
            <div className="rounded-[24px] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)] shadow-[var(--card-shadow)]">
              No sources matched this filter.
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          {selectedSource && <SourceDetailPanel source={selectedSource} />}
        </div>
      </div>
    </div>
  )
}
