import {
  ArrowRight,
  Clock3,
  FileText,
  Leaf,
  GraduationCap,
  Car,
  Brain,
} from 'lucide-react'
import VerdictBadge from './VerdictBadge'

function getIcon(title = '') {
  const value = title.toLowerCase()

  if (value.includes('waste') || value.includes('farm') || value.includes('solar')) {
    return Leaf
  }

  if (value.includes('study') || value.includes('education')) {
    return GraduationCap
  }

  if (value.includes('parking') || value.includes('transport')) {
    return Car
  }

  if (value.includes('mental') || value.includes('health') || value.includes('ai')) {
    return Brain
  }

  return FileText
}

export default function RecentAnalyses({
  analyses = [],
  onSelect,
  onViewAll,
}) {
  return (
    <section className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4 sm:px-6 sm:py-5">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Recent analyses
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {analyses.length > 0
              ? `${analyses.length} ${analyses.length === 1 ? 'analysis' : 'analyses'} recorded in your workspace`
              : 'Your latest innovation analysis results will appear here.'}
          </p>
        </div>

        {analyses.length > 0 && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--muted-bg)]"
          >
            <span>View all ({analyses.length})</span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)]" />
          </button>
        )}
      </div>

      <div className="space-y-2 p-3 sm:p-4">
        {analyses.length > 0 ? (
          analyses.slice(0, 5).map((analysis, index) => {
            const Icon = getIcon(analysis.title)
            const verdict = analysis.result || analysis.overallResult

            return (
              <button
                key={analysis.id}
                type="button"
                onClick={() => onSelect?.(analysis)}
                className={`group flex w-full items-center gap-3 rounded-[18px] border px-3.5 py-3.5 text-left transition duration-200 sm:gap-4 sm:px-4 ${
                  index === 0
                    ? 'border-[var(--border)] bg-gradient-to-r from-[var(--pastel-blue-70)] via-[var(--surface)] to-[var(--surface)] hover:border-[var(--ink-20)]'
                    : 'border-transparent bg-[var(--surface)] hover:border-[var(--border)] hover:bg-[var(--muted-bg)]'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    index === 0
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
                      : 'bg-[var(--muted-bg)] text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[var(--ink)]">
                    {analysis.title}
                  </span>

                  <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">
                    {analysis.description ||
                      analysis.resultData?.summary ||
                      'Click to inspect prior-art comparison and gap summary'}
                  </span>
                </span>

                <VerdictBadge
                  value={verdict}
                  className="hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline-flex"
                />

                <span className="hidden items-center gap-1 text-xs text-[var(--muted)] lg:flex">
                  <Clock3 className="h-3.5 w-3.5" />
                  {analysis.date || analysis.time || 'Recent'}
                </span>

                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
              </button>
            )
          })
        ) : (
          <div className="px-5 py-12 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--muted-bg)] text-[var(--muted)]">
              <FileText className="h-5 w-5" />
            </span>

            <p className="mt-3 text-sm font-medium text-[var(--ink)]">
              No analyses yet
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Start your first analysis to compare against GitHub and OpenAlex.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
