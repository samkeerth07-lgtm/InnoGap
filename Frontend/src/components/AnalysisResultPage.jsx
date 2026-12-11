import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Layers,
  Lightbulb,
  Printer,
  RefreshCw,
  Target,
  X,
} from 'lucide-react'

import { mockAnalysisResult } from '../analysisData'
import VerdictBadge from './VerdictBadge'

function getSimilarityLabel(similarity) {
  if (!similarity) return 'Related'
  if (typeof similarity === 'object' && similarity !== null) {
    return similarity.similarity || 'Related'
  }
  return String(similarity)
}

function EvidenceBadge({ label, active = true }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        active
          ? 'bg-[var(--pastel-green)] text-[var(--success-text)]'
          : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? 'bg-[var(--success)]' : 'bg-[var(--icon-decor)]'
        }`}
      />
      {label}
    </span>
  )
}

function SourceIcon({ type }) {
  const normalized = (type || '').toLowerCase()

  if (
    normalized.includes('github') ||
    normalized.includes('open source')
  ) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pastel-lime)] text-[var(--ink)]">
        <Github className="h-5 w-5" strokeWidth={1.8} />
      </div>
    )
  }

  if (
    normalized.includes('paper') ||
    normalized.includes('research')
  ) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pastel-blue)] text-[var(--ink)]">
        <FileText className="h-5 w-5" strokeWidth={1.8} />
      </div>
    )
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--muted-bg)] text-[var(--ink)]">
      <Layers className="h-5 w-5" strokeWidth={1.8} />
    </div>
  )
}

export default function AnalysisResultPage({
  result = mockAnalysisResult,
  onBack,
  onViewAllSources,
  isSaved = false,
  onSaveReport,
  onPivot,
  initialSelectedSolution = null,
}) {
  const [selectedSolution, setSelectedSolution] = useState(initialSelectedSolution)
  const [copied, setCopied] = useState(false)

  const solutions = result.similarSolutions || []

  const getImplementationEvidence = (solution) => {
    const implementation = solution?.implementation || {}
    const normalizedType = (solution?.type || '').toLowerCase()
    const isPaper =
      normalizedType.includes('paper') || normalizedType.includes('research')

    return {
      isPaper,
      code: Boolean(implementation.codeAvailable),
      runInstructions: Boolean(implementation.runInstructionsAvailable),
      prototype: Boolean(implementation.prototypeMentioned),
      demo: Boolean(implementation.demoAvailable),
      deployment: Boolean(implementation.deploymentMentioned),
      doiAvailable: isPaper && Boolean(solution?.sourceUrl),
    }
  }

  const handleCopySummary = () => {
    const markdown = `# InnoGap Analysis: ${result.title || 'Innovation Analysis'}
**Verdict:** ${result.overallResult || 'Analyzed'}
**Verdict Note:** ${result.overallResultNote || ''}

### Proposed Innovation
${result.proposed || ''}

### Innovation Gap
${result.potentialGap || ''}

### Executive Summary
${result.summary || ''}
`
    navigator.clipboard?.writeText(markdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-full space-y-6 pb-16 pt-2">
      {/* Top Navigation & Action Suite */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--ink)]" />
          <span>Back to dashboard</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
          >
            {copied ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />
                <span>Copy summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
          >
            <Printer className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>Print report</span>
          </button>

          {onPivot && (
            <button
              type="button"
              onClick={() => onPivot(result)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] shadow-[var(--card-shadow)] transition hover:bg-[var(--muted-bg)]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[var(--muted)]" />
              <span>Pivot idea</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSaveReport}
            disabled={isSaved}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium shadow-sm transition ${
              isSaved
                ? 'bg-[var(--pastel-green)] text-[var(--success-text)]'
                : 'bg-[var(--btn-primary)] text-[var(--btn-primary-text)] hover:-translate-y-0.5 hover:bg-[var(--btn-primary-hover)]'
            }`}
          >
            {isSaved ? (
              <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            <span>{isSaved ? 'Saved to ideas' : 'Save report'}</span>
          </button>
        </div>
      </div>

      {/* Title & Status Header */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-green)] px-3 py-1 text-xs font-medium text-[var(--success-text)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
            {result.status || 'Analysis Complete'}
          </span>
          <span className="text-xs text-[var(--muted)]">
            Innovation intelligence brief
          </span>
        </div>

        <h1 className="max-w-4xl text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[34px] sm:leading-[1.16]">
          {result.title}
        </h1>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
          {result.description}
        </p>
      </div>

      {/* Hero: Executive Verdict (soft-blue to white pastel gradient) */}
      <section className="rounded-[24px] border border-[var(--border)] bg-gradient-to-br from-[var(--pastel-blue)]/75 via-[var(--surface)] to-[var(--surface)] p-6 shadow-[var(--card-shadow)] sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--muted)]">
              Executive verdict
            </p>

            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              {result.overallResult}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--text)]">
              {result.overallResultNote}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-2 shadow-[var(--card-shadow)]">
            <VerdictBadge
              value={result.overallResult}
              className="inline-flex rounded-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
            />
          </div>
        </div>
      </section>

      {/* Core Comparison Grid: Proposed Approach vs Identified Gap */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Proposed Approach */}
        <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)]">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--pastel-lime)] text-[var(--ink)]">
              <Lightbulb className="h-5 w-5" strokeWidth={1.9} />
            </span>

            <div>
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Your proposed approach
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Submitted solution &amp; scope
              </p>
            </div>
          </div>

          <p className="text-sm leading-6 text-[var(--text)]">
            {result.proposed}
          </p>

          {result.existingTech?.length > 0 && (
            <div className="mt-5 border-t border-[var(--border)] pt-4">
              <p className="mb-2.5 text-xs font-medium text-[var(--muted)]">
                Core technologies &amp; concepts
              </p>
              <div className="flex flex-wrap gap-2">
                {result.existingTech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Identified Research Gap (Soft Lavender Card inspired by reference screenshot 2) */}
        <div className="flex flex-col justify-between rounded-[24px] bg-[var(--pastel-lavender)] p-6 text-[var(--ink)] shadow-[var(--card-shadow)]">
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--ink)]">
                  <Target className="h-5 w-5" strokeWidth={1.9} />
                </span>

                <div>
                  <h2 className="text-base font-semibold text-[var(--ink)]">
                    Identified research gap
                  </h2>
                  <p className="text-xs text-[var(--ink)]/70">
                    What existing solutions haven&rsquo;t solved yet
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-[var(--surface)]/90 px-2.5 py-1 text-[11px] font-medium text-[var(--ink)]">
                Gap analysis
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--surface)]/80 p-4 text-sm leading-6 text-[var(--ink)]">
              {result.potentialGap}
            </div>
          </div>

          {onPivot && (
            <div className="print:hidden mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--surface)]/65 px-4 py-3">
              <span className="text-xs text-[var(--ink)]/80">
                Want to test a refined angle?
              </span>
              <button
                type="button"
                onClick={() => onPivot(result)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--btn-primary)] px-4 py-2 text-xs font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Pivot &amp; re-analyze</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Discovered Prior Art & Existing Solutions */}
      <section className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] sm:p-6">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--ink)] sm:text-xl">
              Existing solutions &amp; publications
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Ranked GitHub projects and academic papers aligned with your problem. Select any item to inspect full overlap.
            </p>
          </div>

          {onViewAllSources && (
            <button
              type="button"
              onClick={onViewAllSources}
              className="print:hidden group inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--surface)]"
            >
              <span>View all sources</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {solutions.length > 0 ? (
            solutions.map((solution, index) => {
              const evidence = getImplementationEvidence(solution)

              return (
                <button
                  key={solution.id}
                  type="button"
                  onClick={() => setSelectedSolution(solution)}
                  className="group w-full rounded-[20px] border border-[var(--border)] bg-[var(--muted-bg)]/55 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)]/20 hover:bg-[var(--surface)] hover:shadow-[var(--card-shadow-hover)] sm:p-5"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className="hidden pt-1 text-xs font-semibold text-[var(--muted)] sm:block">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <SourceIcon type={solution.type} />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-[var(--ink)]">
                            {solution.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--muted)]">
                            {solution.type}
                          </p>
                        </div>

                        <VerdictBadge
                          value={getSimilarityLabel(solution.similarity)}
                          className="inline-flex w-fit shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold"
                        />
                      </div>

                      <p className="mt-2.5 line-clamp-2 max-w-4xl text-sm leading-6 text-[var(--text)]">
                        {solution.description ||
                          solution.solution ||
                          'No description available.'}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {evidence.isPaper ? (
                          <>
                            <EvidenceBadge label="Peer-reviewed / preprint" active />
                            {evidence.doiAvailable && (
                              <EvidenceBadge label="DOI reference" active />
                            )}
                          </>
                        ) : (
                          <>
                            <EvidenceBadge label="Source code" active={evidence.code} />
                            <EvidenceBadge label="Run instructions" active={evidence.runInstructions} />
                            <EvidenceBadge label="Prototype" active={evidence.prototype} />
                            <EvidenceBadge label="Demo" active={evidence.demo} />
                          </>
                        )}
                      </div>
                    </div>

                    <div className="hidden pt-2 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)] sm:block">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </button>
              )
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--muted-bg)]/40 p-10 text-center">
              <p className="text-sm font-medium text-[var(--ink)]">
                No similar existing solutions were found
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                No searched GitHub repository or OpenAlex paper met our problem alignment threshold.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Executive Summary */}
      <section className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)]">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pastel-yellow)] text-[var(--ink)]">
            <FileText className="h-5 w-5" strokeWidth={1.8} />
          </span>

          <div>
            <h3 className="text-base font-semibold text-[var(--ink)]">
              Executive summary
            </h3>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-[var(--text)]">
              {result.summary}
            </p>
          </div>
        </div>
      </section>

      {/* Detail Slide-over Drawer */}
      {selectedSolution && (
        <div className="print:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close details"
            onClick={() => setSelectedSolution(null)}
            className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-[2px]"
          />

          <aside className="absolute right-0 top-0 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-6 py-4 backdrop-blur">
              <p className="text-sm font-semibold text-[var(--ink)]">
                Candidate solution details
              </p>

              <button
                type="button"
                onClick={() => setSelectedSolution(null)}
                aria-label="Close panel"
                className="rounded-full p-2 text-[var(--muted)] transition hover:bg-[var(--muted-bg)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start gap-4">
                <SourceIcon type={selectedSolution.type} />

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold text-[var(--ink)]">
                    {selectedSolution.name}
                  </h2>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {selectedSolution.type}
                  </p>

                  <VerdictBadge
                    value={getSimilarityLabel(selectedSolution.similarity)}
                    className="mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-6">
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  What it does
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--text)]">
                  {selectedSolution.description ||
                    selectedSolution.solution ||
                    'No detailed description available.'}
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-6">
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  {getImplementationEvidence(selectedSolution).isPaper
                    ? 'Publication evidence'
                    : 'Implementation evidence'}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {(() => {
                    const selEvidence = getImplementationEvidence(selectedSolution)
                    if (selEvidence.isPaper) {
                      return (
                        <>
                          <EvidenceBadge label="Academic research paper" active />
                          <EvidenceBadge label="DOI reference" active={selEvidence.doiAvailable} />
                        </>
                      )
                    }
                    return Object.entries({
                      'Source code': selEvidence.code,
                      'Run instructions': selEvidence.runInstructions,
                      Prototype: selEvidence.prototype,
                      Demo: selEvidence.demo,
                      Deployment: selEvidence.deployment,
                    }).map(([label, active]) => (
                      <EvidenceBadge key={label} label={label} active={active} />
                    ))
                  })()}
                </div>
              </div>

              {selectedSolution.technologies?.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-6">
                  <h3 className="text-sm font-semibold text-[var(--ink)]">
                    Technologies
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedSolution.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(selectedSolution.similarity?.reason ||
                selectedSolution.reason ||
                selectedSolution.solution) && (
                <div className="mt-6 border-t border-[var(--border)] pt-6">
                  <h3 className="text-sm font-semibold text-[var(--ink)]">
                    Why it matters (competitive overlap)
                  </h3>
                  <div className="mt-2.5 rounded-2xl bg-[var(--muted-bg)] p-4 text-sm leading-6 text-[var(--text)]">
                    {selectedSolution.similarity?.reason ||
                      selectedSolution.reason ||
                      selectedSolution.solution}
                  </div>
                </div>
              )}

              {selectedSolution.sourceUrl && (
                <div className="mt-8">
                  <a
                    href={selectedSolution.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--btn-primary)] px-5 py-3 text-sm font-medium text-[var(--btn-primary-text)] shadow-sm transition hover:bg-[var(--btn-primary-hover)]"
                  >
                    <span>Open source project / paper</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
