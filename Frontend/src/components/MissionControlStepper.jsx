import { useState, useEffect } from 'react'
import {
  Brain,
  Search,
  Scale,
  Sparkles,
  Loader2,
  CheckCircle2,
  Terminal,
} from 'lucide-react'

const STAGES = [
  {
    id: 1,
    title: 'Deconstructing hypothesis',
    desc: 'Extracting core domain concepts, target users, and problem-anchored search queries...',
    icon: Brain,
  },
  {
    id: 2,
    title: 'Scanning GitHub & OpenAlex',
    desc: 'Retrieving open-source implementations and peer-reviewed academic literature...',
    icon: Search,
  },
  {
    id: 3,
    title: 'Problem-first relevance gate',
    desc: 'Filtering out generic buzzwords and ranking real domain alignment...',
    icon: Scale,
  },
  {
    id: 4,
    title: 'Synthesizing innovation gap',
    desc: 'Comparing capabilities and compiling your executive verdict report...',
    icon: Sparkles,
  },
]

export default function MissionControlStepper({ problem = '', solution = '' }) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0)
  const [secondsElapsed, setSecondsElapsed] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (secondsElapsed > 26) setCurrentStageIndex(3)
    else if (secondsElapsed > 18) setCurrentStageIndex(2)
    else if (secondsElapsed > 7) setCurrentStageIndex(1)
    else setCurrentStageIndex(0)
  }, [secondsElapsed])

  const progressPercent = Math.min(95, Math.floor((secondsElapsed / 45) * 100))

  return (
    <div className="mx-auto max-w-3xl pb-12 pt-2">
      {/* Header Row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 shadow-[var(--card-shadow)]">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--success)] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--success)]" />
          </span>
          <span className="text-xs font-medium text-[var(--ink)]">
            Agentic AI pipeline running
          </span>
        </div>

        <div className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)]">
          {String(Math.floor(secondsElapsed / 60)).padStart(2, '0')}:
          {String(secondsElapsed % 60).padStart(2, '0')} elapsed
        </div>
      </div>

      {/* Main Stepper Card */}
      <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]">
        {/* Top Dark Header Bar */}
        <div className="flex items-center justify-between bg-[var(--btn-primary)] px-5 py-4 text-[var(--btn-primary-text)] sm:px-6">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-mono text-xs font-medium text-[var(--surface)]">
              innogap-orchestrator · prior-art discovery
            </span>
          </div>

          <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--on-accent)]">
            Live
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-[var(--muted-bg)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Stages */}
        <div className="space-y-5 p-6 sm:p-8">
          {STAGES.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex
            const isCurrent = idx === currentStageIndex
            const isPending = idx > currentStageIndex
            const Icon = stage.icon

            return (
              <div
                key={stage.id}
                className={`flex items-start gap-4 transition-all duration-300 ${
                  isPending ? 'opacity-45' : 'opacity-100'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                    isCompleted
                      ? 'bg-[var(--pastel-green)] text-[var(--success-text)]'
                      : isCurrent
                      ? 'bg-[var(--accent)] text-[var(--on-accent)] ring-4 ring-[var(--accent-tint)]'
                      : 'bg-[var(--muted-bg)] text-[var(--muted)]'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--ink)]">
                      {stage.title}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isCompleted
                          ? 'bg-[var(--pastel-green)] text-[var(--success-text)]'
                          : isCurrent
                          ? 'bg-[var(--pastel-lime)] text-[var(--ink)]'
                          : 'bg-[var(--muted-bg)] text-[var(--muted)]'
                      }`}
                    >
                      {isCompleted ? 'Done' : isCurrent ? 'Running' : 'Queued'}
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {stage.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer Idea Context */}
        <div className="border-t border-[var(--border)] bg-[var(--muted-bg)] px-6 py-4 sm:px-8">
          <p className="text-[11px] font-medium text-[var(--muted)]">
            Investigating problem
          </p>
          <p className="mt-1 truncate text-xs font-medium text-[var(--ink)]">
            &ldquo;{problem}&rdquo;
          </p>
          {solution && (
            <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
              Proposed solution: &ldquo;{solution}&rdquo;
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
