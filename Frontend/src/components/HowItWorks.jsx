import {
  FileText,
  Search,
  Scale,
  Target,
  Plus,
} from 'lucide-react'

const STEPS = [
  {
    number: '01',
    title: 'Describe your idea',
    description: 'Share the core problem and how you plan to solve it.',
    icon: FileText,
    tileBg: 'bg-[var(--pastel-blue)]',
  },
  {
    number: '02',
    title: 'Discover prior art',
    description: 'Scan live GitHub repositories and OpenAlex papers.',
    icon: Search,
    tileBg: 'bg-[var(--pastel-green)]',
  },
  {
    number: '03',
    title: 'Filter & compare',
    description: 'Check real domain alignment and existing capabilities.',
    icon: Scale,
    tileBg: 'bg-[var(--pastel-yellow)]',
  },
  {
    number: '04',
    title: 'Spot the real gap',
    description: 'See what already exists and what is genuinely missing.',
    icon: Target,
    tileBg: 'bg-[var(--pastel-lavender)]',
  },
]

export default function HowItWorks({ analysesCount = 0, onStartAnalysis }) {
  return (
    <div className="space-y-6 xl:col-start-2 xl:row-span-2 xl:grid xl:grid-rows-[subgrid] xl:gap-6 xl:space-y-0">
      {/* Featured Lime Quick-Action Card (matching reference screenshot) */}
      <section className="rounded-[24px] bg-[var(--accent)] p-5 text-[var(--on-accent)] shadow-[var(--card-shadow)] sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--ink-75)]">
            Prior-art check
          </span>
          <span className="rounded-full bg-[var(--surface-85)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink)]">
            {analysesCount} tracked
          </span>
        </div>

        <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[var(--on-accent)]">
          Validate before you build
        </h2>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ink-15)]">
          <div className="h-full w-3/4 rounded-full bg-[var(--btn-primary)]" />
        </div>

        <p className="mt-3 text-xs leading-5 text-[var(--ink-75)]">
          Compare your concept against open-source projects and academic literature in under two minutes.
        </p>

        {onStartAnalysis && (
          <button
            type="button"
            onClick={onStartAnalysis}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--btn-primary)] px-4 py-2.5 text-xs font-medium text-[var(--btn-primary-text)] shadow-sm transition hover:bg-[var(--btn-primary-hover)]"
          >
            <Plus className="h-4 w-4" />
            <span>Start new analysis</span>
          </button>
        )}
      </section>

      {/* Clean White Process Checklist Card */}
      <section className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">
              How InnoGap works
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Four-stage discovery pipeline
            </p>
          </div>
          <span className="rounded-full bg-[var(--muted-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
            4 steps
          </span>
        </div>

        <div className="space-y-3.5">
          {STEPS.map((step) => {
            const Icon = step.icon

            return (
              <div
                key={step.number}
                className="grid min-h-[72px] grid-cols-[36px_minmax(0,1fr)] items-center gap-3 rounded-2xl p-2 transition hover:bg-[var(--muted-bg)]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${step.tileBg} text-[var(--ink)]`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[var(--muted)]">
                      {step.number}
                    </span>
                    <h3 className="text-sm font-medium text-[var(--ink)]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-[var(--muted)]">
                    {step.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
