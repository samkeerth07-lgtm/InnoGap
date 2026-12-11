import {
  ArrowRight,
  FileText,
  Sparkles,
} from 'lucide-react'

export default function StartAnalysisCard({ onStart }) {
  return (
    <section className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--pastel-lime)] text-[var(--ink)]">
            <Sparkles className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              Have a new idea?
            </p>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--muted)]">
              Check research, GitHub projects and existing implementations before spending weeks building.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--btn-primary)] px-5 py-2.5 text-xs font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
        >
          <FileText className="h-4 w-4" />
          <span>Start analysis</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  )
}
