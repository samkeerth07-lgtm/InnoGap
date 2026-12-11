import { ChevronRight } from 'lucide-react'
import SourceIcon from './SourceIcon'
import { badgeClass } from '../sourcesData'

export default function SourceListItem({ source, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3.5 rounded-[20px] border p-4 text-left shadow-[var(--card-shadow)] transition ${
        active
          ? 'border-[var(--btn-primary)] bg-[var(--surface)] ring-1 ring-[var(--btn-primary)]/15'
          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)]/20 hover:bg-[var(--muted-bg)]/50'
      }`}
    >
      <SourceIcon icon={source.icon} style={source.iconStyle} className="h-10 w-10 rounded-xl" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[var(--ink)]">{source.name}</p>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeClass(source.badge)}`}>
            {source.badge}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--muted)]">{source.summary}</p>
      </div>

      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--muted)]" />
    </button>
  )
}
