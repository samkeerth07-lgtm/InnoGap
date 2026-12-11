import { useState, useEffect } from 'react'
import {
  ArrowRight,
  AlertCircle,
  Sparkles,
  Wand2,
} from 'lucide-react'
import FormField from './FormField'
import MissionControlStepper from './MissionControlStepper'

const QUICK_TEMPLATES = [
  {
    label: 'Smart Street Lighting',
    problem: 'Excessive energy waste in urban and municipal street lighting during low-traffic night hours.',
    solution: 'Deploy dynamic IoT mesh dimming sensors on lamps with LoRaWAN communication to illuminate only when motion is detected.',
    domain: 'IoT & Smart Cities',
  },
  {
    label: 'Smart Hydration Bottle',
    problem: 'Office workers and athletes chronically fail to maintain healthy daily hydration habits without tedious manual tracking apps.',
    solution: 'A smart water bottle with an ultrasonic fluid-level sensor integrated into the cap that vibrates when hydration is needed.',
    domain: 'Consumer Hardware',
  },
  {
    label: 'Autonomous Indoor Object Bot',
    problem: 'Elderly individuals and visually impaired persons struggle to locate misplaced household objects like keys and glasses.',
    solution: 'An affordable compact mobile robot with computer vision that maps rooms and fetches misplaced household items without requiring RFID tags.',
    domain: 'Robotics & Vision',
  },
]

const DOMAIN_CHIPS = [
  'Robotics',
  'IoT & Embedded',
  'AI / Machine Learning',
  'Climate & Energy',
  'Healthcare & Biotech',
  'Smart City',
  'Developer Tools',
]

export default function NewAnalysisPage({
  onSubmit,
  isAnalyzing = false,
  error = null,
  onClearError,
  initialProblem = '',
  initialSolution = '',
}) {
  const [problem, setProblem] = useState(initialProblem)
  const [solution, setSolution] = useState(initialSolution)
  const [selectedDomain, setSelectedDomain] = useState('')

  useEffect(() => {
    if (initialProblem) setProblem(initialProblem)
    if (initialSolution) setSolution(initialSolution)
  }, [initialProblem, initialSolution])

  const isValid = problem.trim().length > 0 && solution.trim().length > 0

  const handleSubmit = () => {
    if (!isValid || isAnalyzing) return
    onClearError?.()
    onSubmit?.({
      problem: problem.trim(),
      solution: solution.trim(),
      domain: selectedDomain,
    })
  }

  const applyTemplate = (template) => {
    onClearError?.()
    setProblem(template.problem)
    setSolution(template.solution)
    setSelectedDomain(template.domain)
  }

  // If analysis is in-flight, show the Mission Control Stepper
  if (isAnalyzing) {
    return <MissionControlStepper problem={problem} solution={solution} />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12 pt-2">
      {/* Header */}
      <header>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--muted)] shadow-[var(--card-shadow)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)] ring-2 ring-[var(--ink)]/15" />
          <span>New idea workspace</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-[36px]">
          Start new innovation analysis
        </h1>

        <p className="mt-1.5 max-w-xl text-sm leading-6 text-[var(--muted)]">
          Define your real-world problem and proposed solution. InnoGap scans GitHub repositories and OpenAlex research papers to pinpoint what already exists and where the gap is.
        </p>
      </header>

      {/* Quick 1-Click Templates */}
      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[var(--ink)]">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--pastel-lime)] text-[var(--ink)]">
            <Wand2 className="h-3.5 w-3.5" />
          </span>
          <span>Quick example ideas (click to pre-fill)</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.label}
              type="button"
              onClick={() => applyTemplate(tmpl)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]/25 hover:bg-[var(--pastel-lime)]"
            >
              <Sparkles className="h-3 w-3 text-[var(--muted)]" />
              <span>{tmpl.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-start gap-3 rounded-[20px] border border-[var(--error)]/25 bg-[var(--pastel-red)] p-4 text-[var(--danger-text)]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--error)]" />
          <div className="flex-1 text-sm leading-6">
            <p className="font-semibold">Analysis could not be completed</p>
            <p className="mt-0.5 text-xs opacity-90">{error}</p>
          </div>
          {onClearError && (
            <button
              type="button"
              onClick={onClearError}
              className="rounded-full bg-[var(--surface)]/70 px-3 py-1 text-xs font-medium text-[var(--danger-text)] transition hover:bg-[var(--surface)]"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Main Canvas Form */}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          handleSubmit()
        }}
        className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] sm:p-8"
      >
        <div className="space-y-6">
          {/* Domain Tags Selection */}
          <div>
            <label className="mb-2.5 block text-xs font-medium text-[var(--muted)]">
              Optional domain focus
            </label>
            <div className="flex flex-wrap gap-2">
              {DOMAIN_CHIPS.map((dom) => {
                const isSelected = selectedDomain === dom
                return (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setSelectedDomain(isSelected ? '' : dom)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      isSelected
                        ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shadow-sm'
                        : 'border border-[var(--border)] bg-[var(--muted-bg)] text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {dom}
                  </button>
                )
              })}
            </div>
          </div>

          <FormField
            id="analysis-problem"
            label="Problem statement"
            hint="What core real-world problem, friction, or inefficiency are you trying to solve?"
            placeholder="e.g. Small business owners spend hours manually tracking daily sales records, pending payments, and financial summaries..."
            value={problem}
            disabled={isAnalyzing}
            onChange={(e) => {
              setProblem(e.target.value)
              if (error) onClearError?.()
            }}
          />

          <FormField
            id="analysis-solution"
            label="Your proposed solution"
            hint="How do you plan to solve it? Describe workflows, users, architecture, or key features."
            placeholder="e.g. A natural-language operations assistant that breaks requests into reviewable steps, tracks payments, and generates daily reports..."
            value={solution}
            disabled={isAnalyzing}
            onChange={(e) => {
              setSolution(e.target.value)
              if (error) onClearError?.()
            }}
          />
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--muted)]">
            {isValid
              ? 'Ready to scan GitHub and OpenAlex prior art.'
              : 'Enter both a problem statement and a proposed solution to start.'}
          </p>

          <button
            type="submit"
            disabled={!isValid || isAnalyzing}
            aria-disabled={!isValid || isAnalyzing}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition ${
              isValid && !isAnalyzing
                ? 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] shadow-sm hover:-translate-y-0.5 hover:bg-[var(--btn-primary-hover)]'
                : 'cursor-not-allowed bg-[var(--muted-bg)] text-[var(--muted)]'
            }`}
          >
            <span>Launch investigation</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  )
}
