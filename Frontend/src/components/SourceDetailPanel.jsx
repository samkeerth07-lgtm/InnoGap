import { ExternalLink, CheckCircle2, Tag, Link2, Calendar } from 'lucide-react'
import SourceIcon from './SourceIcon'
import { badgeClass } from '../sourcesData'
import VerdictBadge from './VerdictBadge'

export default function SourceDetailPanel({ source }) {
  const { detail } = source
  const similarity =
    detail?.similarity && typeof detail.similarity === 'object'
      ? detail.similarity
      : typeof detail?.similarity === 'string'
      ? { similarity: detail.similarity }
      : null

  return (
    <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)]">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <SourceIcon icon={source.icon} style={source.iconStyle} className="h-11 w-11 rounded-xl" />
          <div>
            <h2 className="text-base font-semibold text-[var(--ink)]">{source.name}</h2>
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeClass(
                source.badge,
              )}`}
            >
              {source.badge}
            </span>
          </div>
        </div>
        {detail.website && (
          <a
            href={detail.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--btn-primary)] px-3.5 py-1.5 text-xs font-medium text-[var(--btn-primary-text)] transition hover:bg-[var(--btn-primary-hover)]"
          >
            <span>Visit source</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <p className="mb-6 text-sm leading-6 text-[var(--text)]">{detail.fullDescription}</p>

      {detail.capabilities?.length > 0 && (
        <>
          <h3 className="mb-2.5 text-sm font-semibold text-[var(--ink)]">Key capabilities</h3>
          <div className="mb-6 flex flex-wrap gap-2">
            {detail.capabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-full border border-[var(--border)] bg-[var(--muted-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
              >
                {cap}
              </span>
            ))}
          </div>
        </>
      )}

      {detail.whatItDoes?.length > 0 && (
        <>
          <hr className="mb-6 border-[var(--border)]" />
          <h3 className="mb-2.5 text-sm font-semibold text-[var(--ink)]">What it does</h3>
          <ul className="mb-6 space-y-2">
            {detail.whatItDoes.map((point) => (
              <li key={point} className="flex gap-2.5 text-sm leading-6 text-[var(--text)]">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--muted)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <hr className="mb-6 border-[var(--border)]" />

      <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">Relevance to your idea</h3>
      {similarity ? (
        <div className="mb-6 rounded-2xl bg-[var(--muted-bg)] p-4">
          <div className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--pastel-green)] text-[var(--success-text)]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1 text-sm leading-6 text-[var(--text)]">
              <p className="mb-2 flex flex-wrap items-center gap-2 font-medium text-[var(--ink)]">
                <span>Similarity level:</span>
                <VerdictBadge value={similarity.similarity} className="rounded-full px-2.5 py-0.5 text-xs font-semibold" />
              </p>
              {similarity.reason ? <p className="mb-3">{similarity.reason}</p> : null}

              {Array.isArray(similarity.overlap) && similarity.overlap.length > 0 ? (
                <div className="mb-3">
                  <p className="mb-2 text-xs font-medium text-[var(--muted)]">
                    Common capabilities
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {similarity.overlap.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {Array.isArray(similarity.differences) && similarity.differences.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-medium text-[var(--muted)]">
                    Differences
                  </p>
                  <ul className="space-y-1.5">
                    {similarity.differences.map((item) => (
                      <li key={item} className="flex gap-2 text-xs leading-5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--muted)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)] p-4 text-sm text-[var(--muted)]">
          Similarity analysis is not available for this source.
        </div>
      )}

      <hr className="mb-6 border-[var(--border)]" />

      <h3 className="mb-3 text-sm font-semibold text-[var(--ink)]">Source details</h3>
      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="flex items-center gap-2 text-[var(--muted)]">
            <Tag className="h-4 w-4" />
            Type
          </dt>
          <dd className="font-medium text-[var(--ink)]">{detail.type}</dd>
        </div>
        {detail.website && (
          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2 text-[var(--muted)]">
              <Link2 className="h-4 w-4" />
              Website
            </dt>
            <dd className="min-w-0 truncate">
              <a
                href={detail.website}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink)] underline decoration-[var(--border)] underline-offset-2 hover:decoration-[var(--ink)]"
              >
                {detail.website}
              </a>
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <dt className="flex items-center gap-2 text-[var(--muted)]">
            <Calendar className="h-4 w-4" />
            Accessed
          </dt>
          <dd className="text-[var(--muted)]">{detail.lastAccessed}</dd>
        </div>
      </dl>
    </div>
  )
}
