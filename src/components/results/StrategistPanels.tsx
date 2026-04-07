'use client'

import type { AnalysisResult, ScoreBlockerDimension } from '@/types'
import { BarChart3, Briefcase, Target, AlertTriangle, MapPin } from 'lucide-react'

const DIMENSION_LABELS: Record<ScoreBlockerDimension, string> = {
  keywordMatch: 'Keyword match',
  requiredSkills: 'Skills alignment',
  toolPlatformMatch: 'Tools & platforms',
  responsibilityAlignment: 'Responsibilities',
  formattingReadability: 'Formatting & readability',
  seniorityAlignment: 'Seniority fit',
}

function hasJdContent(r: AnalysisResult): boolean {
  const j = r.jdIntelligence
  if (!j) return false
  return (
    j.coreResponsibilities.length > 0 ||
    j.requiredSkills.length > 0 ||
    j.preferredSkills.length > 0 ||
    j.tools.length > 0 ||
    j.softSkills.length > 0 ||
    Boolean(j.senioritySignals?.trim()) ||
    j.implicitExpectations.length > 0 ||
    j.keywordImportance.length > 0 ||
    j.repeatedKeywords.length > 0
  )
}

function hasDiagnosticContent(r: AnalysisResult): boolean {
  const d = r.resumeDiagnostic
  if (!d) return false
  return (
    d.strengths.length > 0 ||
    d.gaps.length > 0 ||
    d.underutilizedExperience.length > 0 ||
    d.redFlags.length > 0
  )
}

export function ScoreBlockersPanel({ result }: { result: AnalysisResult }) {
  const blockers = result.scoreBlockers ?? []
  if (blockers.length === 0) return null

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-primary shrink-0" aria-hidden />
        <h3 className="text-lg font-semibold">What is limiting your score</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Honest view per scoring dimension — maximise real interview conversion, not a fake &quot;100&quot;.
      </p>
      <ul className="space-y-4">
        {blockers.map((b, i) => (
          <li key={`${b.dimension}-${i}`} className="border-t border-border pt-4 first:border-0 first:pt-0">
            <p className="text-sm font-medium text-foreground mb-2">
              {DIMENSION_LABELS[b.dimension] ?? b.dimension}
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              {b.reasons.map((reason, j) => (
                <li key={j}>{reason}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function JdIntelligencePanel({ result }: { result: AnalysisResult }) {
  if (!hasJdContent(result)) return null
  const j = result.jdIntelligence

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Briefcase className="w-5 h-5 text-violet-600 shrink-0" aria-hidden />
        <h3 className="text-lg font-semibold">Job description intelligence</h3>
      </div>
      <div className="space-y-5 text-sm">
        {j.coreResponsibilities.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Core responsibilities
            </h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {j.coreResponsibilities.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        <div className="grid md:grid-cols-2 gap-4">
          {j.requiredSkills.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Required skills
              </h4>
              <ul className="flex flex-wrap gap-1.5">
                {j.requiredSkills.map(x => (
                  <li
                    key={x}
                    className="text-xs px-2 py-1 rounded-full bg-violet-100 text-violet-800 border border-violet-200"
                  >
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {j.preferredSkills.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Preferred skills
              </h4>
              <ul className="flex flex-wrap gap-1.5">
                {j.preferredSkills.map(x => (
                  <li
                    key={x}
                    className="text-xs px-2 py-1 rounded-full bg-secondary text-muted-foreground border border-border"
                  >
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {j.tools.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Tools &amp; technologies
            </h4>
            <p className="text-muted-foreground">{j.tools.join(' · ')}</p>
          </section>
        )}
        {j.softSkills.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Soft skills
            </h4>
            <p className="text-muted-foreground">{j.softSkills.join(' · ')}</p>
          </section>
        )}
        {j.senioritySignals?.trim() && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Seniority signals
            </h4>
            <p className="text-muted-foreground leading-relaxed">{j.senioritySignals}</p>
          </section>
        )}
        {j.implicitExpectations.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Implicit expectations
            </h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {j.implicitExpectations.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        {j.keywordImportance.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Keyword emphasis (JD)
            </h4>
            <div className="flex flex-wrap gap-2">
              {j.keywordImportance.map((k, i) => (
                <span
                  key={`${k.term}-${i}`}
                  className={`text-xs px-2 py-1 rounded-md border ${
                    k.level === 'high'
                      ? 'bg-amber-100 text-amber-900 border-amber-200'
                      : k.level === 'medium'
                        ? 'bg-secondary text-muted-foreground border-border'
                        : 'bg-muted/50 text-muted-foreground border-transparent'
                  }`}
                >
                  {k.term}
                  <span className="opacity-60 ml-1">({k.level})</span>
                </span>
              ))}
            </div>
          </section>
        )}
        {j.repeatedKeywords.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Repeated / stressed keywords
            </h4>
            <p className="text-muted-foreground">{j.repeatedKeywords.join(' · ')}</p>
          </section>
        )}
      </div>
    </div>
  )
}

export function ResumeDiagnosticPanel({ result }: { result: AnalysisResult }) {
  if (!hasDiagnosticContent(result)) return null
  const d = result.resumeDiagnostic

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden />
        <h3 className="text-lg font-semibold">Resume diagnostic</h3>
      </div>
      <div className="grid md:grid-cols-2 gap-6 text-sm">
        {d.strengths.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Strengths</h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {d.strengths.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        {d.gaps.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-2">Gaps</h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {d.gaps.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        {d.underutilizedExperience.length > 0 && (
          <section className="md:col-span-2">
            <h4 className="text-xs font-semibold text-primary uppercase tracking-wide mb-2">
              Underutilised experience
            </h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {d.underutilizedExperience.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        {d.redFlags.length > 0 && (
          <section className="md:col-span-2">
            <h4 className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden />
              Red flags
            </h4>
            <ul className="space-y-2">
              {d.redFlags.map((rf, i) => (
                <li key={i} className="text-muted-foreground">
                  <span className="text-foreground font-medium">{rf.type}:</span> {rf.detail}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

export function KeywordPlacementPanel({ result }: { result: AnalysisResult }) {
  const rows = result.keywordPlacement ?? []
  if (rows.length === 0) return null

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5 text-cyan-600 shrink-0" aria-hidden />
        <h3 className="text-lg font-semibold">Where to add keywords</h3>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Suggested sections only — add terms when they reflect real experience.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <caption className="sr-only">Suggested resume sections for missing keywords</caption>
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th className="py-2 pr-4 font-medium">Keyword</th>
              <th className="py-2 pr-4 font-medium">Sections</th>
              <th className="py-2 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={`${row.keyword}-${i}`} className="border-b border-border/60">
                <td className="py-2 pr-4 align-top font-medium text-foreground">{row.keyword}</td>
                <td className="py-2 pr-4 align-top text-muted-foreground">
                  {row.suggestedSections.length > 0 ? row.suggestedSections.join(', ') : '—'}
                </td>
                <td className="py-2 align-top text-muted-foreground">{row.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
