import { useState, useEffect } from 'react'
import {
  Search,
  PlusCircle,
  Bookmark,
  FileText,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

export default function CommandBarModal({
  isOpen,
  onClose,
  analyses = [],
  onSelectAnalysis,
  onNavigate,
}) {
  const [query, setQuery] = useState('')

  // Close on Escape, toggle on Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (isOpen) onClose?.()
        else onNavigate?.('command-bar-toggle')
      }
      if (e.key === 'Escape' && isOpen) {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, onNavigate])

  if (!isOpen) return null

  const filteredAnalyses = query.trim()
    ? analyses.filter((a) =>
        (a.title || '').toLowerCase().includes(query.toLowerCase()) ||
        (a.problemStatement || '').toLowerCase().includes(query.toLowerCase())
      )
    : analyses.slice(0, 4)

  const handleAction = (callback) => {
    onClose?.()
    callback?.()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--overlay)] p-3 backdrop-blur-sm sm:p-6">
      <button
        type="button"
        aria-label="Close command bar"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-dialog-title"
        className="relative z-10 flex max-h-[calc(100vh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:max-h-[calc(100vh-3rem)]"
      >
        <div className="border-b border-[var(--border)] px-5 pb-5 pt-5 sm:px-7 sm:pb-6 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)]">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h2 id="search-dialog-title" className="text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl">
                  Search your ideas
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted)] sm:text-sm">
                  Find an analyzed idea or jump straight into a workflow.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="rounded-full p-2 text-[var(--muted)] transition hover:bg-[var(--muted-bg)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)] px-4 py-3 transition focus-within:border-[var(--btn-primary)] focus-within:bg-[var(--surface)] focus-within:ring-2 focus-within:ring-[var(--btn-primary)]/10">
            <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search analyses by title or idea..."
              aria-label="Search analyses"
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus-visible:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="rounded-full p-1 text-[var(--muted)] transition hover:bg-[var(--muted-bg)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
          {!query && (
            <div>
              <p className="mb-2.5 px-1 text-xs font-medium text-[var(--muted)]">
                Quick actions
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleAction(() => onNavigate('new-analysis'))}
                  className="group flex items-center gap-3 rounded-[18px] border border-[var(--border)] bg-[var(--pastel-lime)]/65 p-3.5 text-left transition hover:border-[var(--ink)]/20 hover:bg-[var(--accent)]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--btn-primary)] text-[var(--btn-primary-text)]">
                    <PlusCircle className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[var(--ink)]">Start a new analysis</span>
                    <span className="mt-0.5 block text-[11px] text-[var(--ink)]/75">Explore an idea for gaps</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink)]/60 transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(() => onNavigate('saved-ideas'))}
                  className="group flex items-center gap-3 rounded-[18px] border border-[var(--border)] bg-[var(--pastel-blue)]/65 p-3.5 text-left transition hover:border-[var(--ink)]/20 hover:bg-[var(--pastel-blue)]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--ink)]">
                    <Bookmark className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[var(--ink)]">View saved ideas</span>
                    <span className="mt-0.5 block text-[11px] text-[var(--ink)]/75">Open bookmarked reports</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink)]/60 transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                </button>
              </div>
            </div>
          )}

          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <p className="text-xs font-medium text-[var(--muted)]">
                {query ? 'Matching analyses' : 'Recent analyses'}
              </p>
              {filteredAnalyses.length > 0 && (
                <span className="text-xs text-[var(--muted)]">
                  {filteredAnalyses.length} {filteredAnalyses.length === 1 ? 'result' : 'results'}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {filteredAnalyses.length > 0 ? (
                filteredAnalyses.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAction(() => onSelectAnalysis(item))}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-3 text-left transition hover:border-[var(--border)] hover:bg-[var(--muted-bg)] sm:px-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--muted-bg)] text-[var(--ink)] group-hover:bg-[var(--surface)]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[var(--ink)]">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">
                        {item.date || 'Recent'} <span aria-hidden="true">·</span> {item.result || 'Analyzed'}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                  </button>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--border)] px-5 py-10 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--muted-bg)] text-[var(--muted)]">
                    <Search className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-[var(--ink)]">
                    {query ? 'No matching analyses' : 'No analyses yet'}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {query
                      ? <>Try another search for <span className="font-medium text-[var(--ink)]">&ldquo;{query}&rdquo;</span>.</>
                      : 'Start a new analysis and your ideas will show up here.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
