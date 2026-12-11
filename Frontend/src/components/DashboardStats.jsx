import { useMemo } from 'react'
import {
  FileText,
  Bookmark,
  Target,
} from 'lucide-react'

export default function DashboardStats({ analyses = [], savedIdeas = [] }) {
  const stats = useMemo(() => {
    const totalAnalyses = analyses.length
    const totalSaved = savedIdeas.length

    // Dynamically calculate how many analyses identified a potential innovation gap
    const potentialGapsCount = analyses.filter((item) => {
      const resultStr = String(item.result || item.overallResult || '').toLowerCase()
      const gapText = item.resultData?.potentialGap || item.potentialGap || ''
      return (
        resultStr.includes('gap') ||
        resultStr.includes('partial') ||
        resultStr.includes('no similar') ||
        resultStr.includes('new') ||
        (gapText && !gapText.toLowerCase().includes('no clear functional gap'))
      )
    }).length

    return [
      {
        label: 'Total analyses',
        value: String(totalAnalyses),
        note: totalAnalyses === 1 ? '1 idea scanned' : `${totalAnalyses} ideas scanned`,
        icon: FileText,
        cardBg: 'bg-[var(--pastel-blue)]',
      },
      {
        label: 'Potential gaps',
        value: String(potentialGapsCount),
        note: potentialGapsCount === 1 ? '1 opportunity found' : `${potentialGapsCount} opportunities found`,
        icon: Target,
        cardBg: 'bg-[var(--pastel-green)]',
      },
      {
        label: 'Saved ideas',
        value: String(totalSaved),
        note: totalSaved === 1 ? '1 report bookmarked' : `${totalSaved} reports bookmarked`,
        icon: Bookmark,
        cardBg: 'bg-[var(--pastel-lime)]',
      },
    ]
  }, [analyses, savedIdeas])

  return (
    <section className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)]">
            Innovation report
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Live metrics across your evaluated concepts and bookmarks.
          </p>
        </div>

        <span className="rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
          Workspace live
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, note, icon: Icon, cardBg }) => (
          <div
            key={label}
            className={`rounded-[18px] ${cardBg} p-4 transition duration-200 hover:-translate-y-0.5 sm:p-5`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--ink-75)]">
                {label}
              </p>
              <Icon className="h-4 w-4 text-[var(--ink-60)]" strokeWidth={1.8} />
            </div>

            <p className="mt-3 text-3xl font-semibold tracking-tight text-[var(--ink)]">
              {value}
            </p>

            <p className="mt-2 text-xs text-[var(--ink-60)]">
              {note}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
