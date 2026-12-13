import {
  LayoutGrid,
  CirclePlus,
  FileText,
  Bookmark,
  Search,
  Lightbulb,
} from 'lucide-react'
import { useState } from 'react'
import Login from '../pages/login'


const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { key: 'new-analysis', label: 'New Analysis', icon: CirclePlus },
  { key: 'my-analyses', label: 'My Analyses', icon: FileText },
  { key: 'saved-ideas', label: 'Saved Ideas', icon: Bookmark },
]

export default function Sidebar({
  active = 'dashboard',
  onNavigate,
  onOpenCommandBar,
}) {
  return (
    <header className="print:hidden w-full shrink-0 bg-[var(--bg)]">
      <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate?.('dashboard')}
          className="group flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 text-left transition"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--btn-primary)] text-[var(--accent)] shadow-sm transition group-hover:scale-105">
            <Lightbulb className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
            InnoGap
          </span>
        </button>

        {/* Pill Navigation */}
        <nav
          aria-label="Primary"
          className="flex min-w-0 items-center gap-1 overflow-x-auto rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 shadow-[var(--card-shadow)]"
        >
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const isActive = key === active

            return (
              <button
                key={key}
                type="button"
                title={label}
                onClick={() => onNavigate?.(key)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 sm:px-4 sm:py-2 sm:text-[13px] ${
                  isActive
                    ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shadow-sm'
                    : 'text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                <span className="hidden md:inline">{label}</span>
                <span className="sr-only md:hidden">{label}</span>
                {isActive && <span className="sr-only">(current)</span>}
              </button>
            )
          })}
        </nav>

        {/* Quick Search / Workspace Pill */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onOpenCommandBar?.()}
            aria-label="Search ideas"
            className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 pr-3 text-left shadow-[var(--card-shadow)] transition hover:border-[var(--ink-20)] hover:bg-[var(--surface)]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
              <Search className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span className="hidden text-xs font-medium text-[var(--ink)] sm:inline">
              Quick search
            </span>
            <kbd className="hidden rounded-md border border-[var(--border)] bg-[var(--muted-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)] lg:inline-block">
              Ctrl K
            </kbd>
          </button>
        </div>
      </div>
    </header>
  )
}
