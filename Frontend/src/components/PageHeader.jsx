import { useMemo } from 'react'
import { Plus, Search } from 'lucide-react'

export default function PageHeader({
  analyses = [],
  savedIdeas = [],
  onStartAnalysis,
  onOpenCommandBar,
}) {
  const gapsCount = useMemo(
    () =>
      analyses.filter((item) => {
        const resultStr = String(item.result || item.overallResult || '').toLowerCase()
        const gapText = item.resultData?.potentialGap || item.potentialGap || ''
        return (
          resultStr.includes('gap') ||
          resultStr.includes('partial') ||
          resultStr.includes('no similar') ||
          resultStr.includes('new') ||
          (gapText && !gapText.toLowerCase().includes('no clear functional gap'))
        )
      }).length,
    [analyses],
  )

  return (
    <section className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-[36px] sm:leading-[1.12]">
          Ideas into insight
        </h1>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--muted)]">
          <span>InnoGap Workspace</span>
          
          
            
          
        </p>
      </div>

      
    </section>
  )
}
