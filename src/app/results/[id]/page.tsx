'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import type { AnalysisSession, ApplicationStatus } from '@/types'
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ORDER,
} from '@/lib/application-status'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import ScoreGauge from '@/components/results/ScoreGauge'
import KeywordsPanel from '@/components/results/KeywordsPanel'
import FormattingWarnings from '@/components/results/FormattingWarnings'
import SectionGapAnalysis from '@/components/results/SectionGapAnalysis'
import BulletRewriter from '@/components/results/BulletRewriter'
import CoverLetterPanel from '@/components/results/CoverLetterPanel'
import OptimizedResumePanel from '@/components/results/OptimizedResumePanel'
import InterviewPanel from '@/components/results/InterviewPanel'
import ExportButtons from '@/components/results/ExportButtons'
import {
  ScoreBlockersPanel,
  JdIntelligencePanel,
  ResumeDiagnosticPanel,
  KeywordPlacementPanel,
} from '@/components/results/StrategistPanels'
import { normalizeSession } from '@/lib/sessionNormalize'
import { AlertCircle, ArrowLeft, ClipboardList, ExternalLink, Info } from 'lucide-react'
import { cn, formatDate, roleLabel, toneLabel, atsScoreToLetterGrade } from '@/lib/utils'

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.id as string

  const [session, setSession] = useState<AnalysisSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusPatching, setStatusPatching] = useState(false)

  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`)
        const text = await res.text()
        let data: { session?: AnalysisSession }
        try {
          data = JSON.parse(text) as { session?: AnalysisSession }
        } catch {
          throw new Error('Invalid response from server')
        }
        if (!res.ok || !data.session) throw new Error('Session not found')
        setSession(normalizeSession(data.session))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load results')
      } finally {
        setLoading(false)
      }
    }
    fetchSession()
  }, [sessionId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" label="Loading your results..." />
      </div>
    )
  }

  if (error || !session) {
    return (
      <div
        className="container max-w-6xl mx-auto px-4 py-20 text-center"
        role="alert"
        aria-live="assertive"
      >
        <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" aria-hidden />
        <h2 className="text-xl font-bold mb-2 text-foreground">Results Not Found</h2>
        <p className="text-muted-foreground mb-6">{error ?? 'This session may have expired.'}</p>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    )
  }

  const { result } = session
  const pipelineStatus = session.applicationStatus ?? 'evaluating'
  const letterGrade = atsScoreToLetterGrade(result.atsScore)

  async function handlePipelineStatusChange(applicationStatus: ApplicationStatus) {
    setStatusPatching(true)
    try {
      const res = await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationStatus }),
      })
      const raw = await res.text()
      let data: { session?: AnalysisSession }
      try {
        data = JSON.parse(raw) as { session?: AnalysisSession }
      } catch {
        return
      }
      if (res.ok && data.session) {
        setSession(normalizeSession(data.session))
      }
    } finally {
      setStatusPatching(false)
    }
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))] w-full min-w-0 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden />
          New Analysis
        </button>
        <div className="sm:ml-auto text-right">
          <p className="text-xs text-muted-foreground">
            {formatDate(session.createdAt)} · {roleLabel(session.role)} · {toneLabel(session.tone)}
          </p>
          {result.llmProvider !== 'none' && (
            <p className="text-xs text-muted-foreground/60">
              AI: {result.llmProvider} · {result.processingMs}ms
            </p>
          )}
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/90 dark:bg-slate-950/40 dark:border-slate-800 px-4 py-3 text-sm text-slate-800 dark:text-slate-200 space-y-3">
        <div className="flex gap-2 items-start">
          <Info className="w-4 h-4 mt-0.5 shrink-0 opacity-80" aria-hidden />
          <p className="leading-relaxed">
            <strong className="text-foreground">Review before you apply.</strong> ATS Elite does not submit applications
            or log into employer sites. Treat outputs as drafts — confirm every claim matches your real experience.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground font-medium uppercase tracking-wide">Composite tier</span>
            <span className="font-bold tabular-nums px-2 py-0.5 rounded-md border border-border bg-background">
              {letterGrade}
            </span>
            <span className="text-muted-foreground">({result.atsScore}/100 — heuristic only)</span>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3 sm:ml-auto items-center">
            {session.jobUrl && (
              <a
                href={session.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 hover:text-violet-500"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden />
                Posting link
              </a>
            )}
            <Link
              href="/tracker"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-violet-600"
            >
              <ClipboardList className="w-3.5 h-3.5" aria-hidden />
              Career tracker
            </Link>
            <label className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground whitespace-nowrap">Status</span>
              <select
                value={pipelineStatus}
                disabled={statusPatching}
                onChange={e => handlePipelineStatusChange(e.target.value as ApplicationStatus)}
                className={cn(
                  'rounded-lg border border-border bg-background px-2 py-1.5 text-xs font-medium min-w-[9rem]',
                  statusPatching && 'opacity-60'
                )}
                aria-label="Pipeline status for this evaluation"
              >
                {APPLICATION_STATUS_ORDER.map(s => (
                  <option key={s} value={s}>
                    {APPLICATION_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* 1 — ATS score + breakdown */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <ScoreGauge result={result} />
        <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
          <ScoreBreakdownCard label="Keyword Match" value={result.scoreBreakdown.keywordMatch} weight="35%" />
          <ScoreBreakdownCard label="Skills Alignment" value={result.scoreBreakdown.requiredSkills} weight="20%" />
          <ScoreBreakdownCard label="Tools & Platforms" value={result.scoreBreakdown.toolPlatformMatch} weight="15%" />
          <ScoreBreakdownCard label="Responsibilities" value={result.scoreBreakdown.responsibilityAlignment} weight="10%" />
          <ScoreBreakdownCard label="Formatting" value={result.scoreBreakdown.formattingReadability} weight="10%" />
          <ScoreBreakdownCard
            label="Seniority Fit"
            value={result.scoreBreakdown.seniorityAlignment ?? 0}
            weight="10%"
          />
        </div>
      </div>

      <ScoreBlockersPanel result={result} />

      <ExportButtons result={result} />

      {result.llmProvider === 'none' && (
        <div className="mb-6 p-4 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-sm">
          <strong>No LLM provider configured.</strong> Showing keyword scoring only. To enable strategist analysis,
          rewrites, cover letters, and talking points, copy <code>.env.example</code> to <code>.env.local</code> and
          add your API key, then re-run the analysis.
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-2">
        <JdIntelligencePanel result={result} />
        <ResumeDiagnosticPanel result={result} />
      </div>

      {/* 2 — Keyword gap */}
      <KeywordsPanel result={result} />
      <KeywordPlacementPanel result={result} />

      {(result.improvementSuggestions ?? []).length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
          <h3 className="text-lg font-semibold mb-3">Further improvements</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Honest next steps — no invented credentials.
          </p>
          <ul className="space-y-2">
            {(result.improvementSuggestions ?? []).map((s, i) => (
              <li key={i} className="flex gap-3 text-sm text-foreground">
                <span className="text-primary font-mono text-xs shrink-0 pt-0.5">{i + 1}.</span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.formattingWarnings.length > 0 && (
        <FormattingWarnings warnings={result.formattingWarnings} />
      )}

      {result.sectionGapAnalysis.length > 0 && (
        <SectionGapAnalysis gaps={result.sectionGapAnalysis} />
      )}

      {/* 3 — Optimised resume */}
      {result.optimizedFullResume?.trim() && (
        <OptimizedResumePanel text={result.optimizedFullResume} sessionId={sessionId} />
      )}

      {/* 4 — Improved bullets */}
      {(result.rewrittenBullets.length > 0 ||
        result.optimizedSummary.optimized ||
        result.optimizedSkills.optimized) && (
        <BulletRewriter result={result} />
      )}

      {/* 5 — Cover letter */}
      {result.coverLetterVersions.length > 0 && (
        <CoverLetterPanel versions={result.coverLetterVersions} />
      )}

      {result.interviewTalkingPoints.length > 0 && (
        <InterviewPanel points={result.interviewTalkingPoints} />
      )}

      <div className="mt-10 p-4 rounded-lg border border-border bg-muted/30 text-xs text-muted-foreground">
        <strong className="text-foreground">Disclaimer:</strong> This ATS score is an estimate based on
        keyword analysis and heuristic checks. Real ATS systems vary — results may differ. No hiring outcomes
        are guaranteed. Always review and verify all generated content for accuracy before submitting. ATS
        Elite does not fabricate experience, credentials, or qualifications.
      </div>
    </div>
  )
}

function ScoreBreakdownCard({
  label,
  value,
  weight,
}: {
  label: string
  value: number
  weight: string
}) {
  const color =
    value >= 75
      ? 'text-emerald-700'
      : value >= 55
        ? 'text-amber-700'
        : value >= 35
          ? 'text-orange-700'
          : 'text-red-700'

  const bgColor =
    value >= 75
      ? 'bg-emerald-500'
      : value >= 55
        ? 'bg-amber-500'
        : value >= 35
          ? 'bg-orange-500'
          : 'bg-red-500'

  return (
    <div className="rounded-xl border border-border bg-card p-4 card-glow">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs text-muted-foreground">{weight}</span>
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${bgColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
