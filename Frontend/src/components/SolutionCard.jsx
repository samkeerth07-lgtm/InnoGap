import { Bot, Brain, Cpu } from 'lucide-react'

const ICONS = { bot: Bot, brain: Brain, cpu: Cpu }

function truncateText(text, maxLength = 160) {
  if (!text) return ''

  return text.length > maxLength
    ? `${text.slice(0, maxLength)}...`
    : text
}

export default function SolutionCard({ solution }) {
  const Icon = ICONS[solution.icon] ?? Bot

  return (
    <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
      <div className="mb-3 flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${solution.iconBg}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[var(--ink)]">{solution.name}</p>
          <p className="text-xs text-[var(--muted)]">{solution.type}</p>
        </div>
      </div>

      <p className="mb-4 text-sm leading-6 text-[var(--text)]">
        {truncateText(solution.description, 160)}
      </p>

      <div className="rounded-2xl bg-[var(--muted-bg)] p-3.5">
        <p className="mb-2 text-xs font-medium text-[var(--muted)]">Key capabilities</p>
        <div className="flex flex-wrap gap-2">
          {solution.capabilities.map((cap) => (
            <span
              key={cap}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink)]"
            >
              {cap}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
