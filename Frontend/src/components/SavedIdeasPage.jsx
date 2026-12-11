import { Bookmark, ChevronRight, FileText } from 'lucide-react'
import { ANALYSIS_ICONS } from './analysisIcons'
import VerdictBadge from './VerdictBadge'

export default function SavedIdeasPage({ savedIdeas, onSelect }) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 pt-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)]">
            Saved ideas
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Reports you&rsquo;ve bookmarked for quick comparison and follow-up.
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)]">
          {savedIdeas.length} {savedIdeas.length === 1 ? 'saved' : 'saved'}
        </span>
      </div>

      <section className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-6">
        {savedIdeas.length === 0 ? (
          <div className="py-12 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--pastel-lime)] text-[var(--ink)]">
              <Bookmark className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-medium text-[var(--ink)]">
              No saved ideas yet
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Open an analysis result and select &ldquo;Save report&rdquo; to keep it here.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_170px_120px_24px] gap-4 border-b border-[var(--border)] px-3 pb-3 text-xs font-medium text-[var(--muted)] md:grid">
              <span>Idea</span>
              <span>Verdict</span>
              <span>Saved on</span>
              <span />
            </div>

            <ul className="divide-y divide-[var(--border)]">
              {savedIdeas.map((item) => {
                const Icon = ANALYSIS_ICONS[item.icon] || FileText
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect?.(item)}
                      className="group flex w-full flex-col gap-3 rounded-2xl px-3 py-4 text-left transition hover:bg-[var(--muted-bg)] md:grid md:grid-cols-[minmax(0,1fr)_170px_120px_24px] md:items-center md:gap-4"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--pastel-green)] text-[var(--success-text)]">
                          <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                        </span>
                        <span className="truncate text-sm font-medium text-[var(--ink)]">
                          {item.title}
                        </span>
                      </span>

                      <div className="flex items-center justify-between gap-2 pl-12 md:contents md:pl-0">
                        <VerdictBadge
                          value={item.result}
                          className="inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-medium"
                        />
                        <span className="text-xs text-[var(--muted)] md:text-sm">
                          {item.date}
                        </span>
                        <ChevronRight className="hidden h-4 w-4 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)] md:block" />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
