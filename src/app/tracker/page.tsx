'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ClipboardList,
  ArrowRight,
  Trash2,
  Zap,
  AlertCircle,
  ExternalLink,
  Filter,
} from 'lucide-react'
import type { ApplicationStatus, SessionSummary } from '@/types'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ORDER,
} from '@/lib/application-status'
import { cn, formatDate, roleLabel, scoreToColor, atsScoreToLetterGrade } from '@/lib/utils'

const FILTER_OPTIONS: Array<{ id: 'all' | ApplicationStatus; label: string }> = [
  { id: 'all', label: 'All' },
  ...APPLICATION_STATUS_ORDER.map(s => ({ id: s, label: APPLICATION_STATUS_LABELS[s] })),
]

function statusBadgeClass(s: ApplicationStatus): string {
  switch (s) {
    case 'shortlisted':
      return 'bg-violet-50 text-violet-900 border-violet-200'
    case 'applied':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200'
    case 'rejected':
      return 'bg-slate-100 text-slate-700 border-slate-200'
    case 'archived':
      return 'bg-muted text-muted-foreground border-border'
    default:
      return 'bg-amber-50 text-amber-900 border-amber-200'
  }
}

export default function TrackerPage() {
  const [sessions, setSessions] = useState<SessionSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | ApplicationStatus>('all')
  const [updating, setUpdating] = useState<string | null>(null)

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/sessions')
      if (!res.ok) throw new Error('Failed to load tracker')
      const data = await res.json()
      setSessions(data.sessions ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tracker')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSessions()
  }, [fetchSessions])

  const filtered = useMemo(() => {
    if (filter === 'all') return sessions
    return sessions.filter(s => (s.applicationStatus ?? 'evaluating') === filter)
  }, [sessions, filter])

  async function handleDelete(id: string) {
    if (!confirm('Delete this evaluation? This cannot be undone.')) return
    setDeleting(id)
    try {
      await fetch(`/api/sessions/${id}`, { method: 'DELETE' })
      setSessions(s => s.filter(x => x.id !== id))
    } catch {
      alert('Failed to delete session')
    } finally {
      setDeleting(null)
    }
  }

  async function handleStatusChange(id: string, applicationStatus: ApplicationStatus) {
    setUpdating(id)
    try {
      const res = await fetch(`/api/sessions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationStatus }),
      })
      if (!res.ok) throw new Error('Update failed')
      setSessions(prev =>
        prev.map(s => (s.id === id ? { ...s, applicationStatus } : s))
      )
    } catch {
      alert('Could not update status')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))] w-full min-w-0">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1 flex items-center gap-2">
            <ClipboardList className="w-8 h-8 text-violet-600" aria-hidden />
            <span>
              <span className="text-gradient">Career</span> tracker
            </span>
          </h1>
          <p className="text-muted-foreground text-sm max-w-xl">
            Saved evaluations from your dashboard — scores, posting links, and pipeline stage. Update status after you
            review outputs; nothing is submitted to employers from this app.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all"
        >
          <Zap className="w-4 h-4" />
          New evaluation
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Filter className="w-4 h-4 shrink-0" aria-hidden />
          <span className="sr-only">Filter by status</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                filter === opt.id
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" label="Loading tracker…" />
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {!loading && !error && sessions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center rounded-xl border border-dashed border-border bg-card/50">
          <ClipboardList className="w-16 h-16 text-muted-foreground/30 mb-4" aria-hidden />
          <h2 className="text-xl font-semibold mb-2">No evaluations yet</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Run an analysis from the dashboard. Optional job URLs and status updates help you manage a pipeline like a
            personal ops system.
          </p>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold hover:from-violet-500 hover:to-indigo-500 transition-all"
          >
            <Zap className="w-4 h-4" />
            Open dashboard
          </Link>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map(session => (
            <TrackerRow
              key={session.id}
              session={session}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              isDeleting={deleting === session.id}
              isUpdating={updating === session.id}
            />
          ))}
        </div>
      )}

      {!loading && !error && sessions.length > 0 && filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-12 text-sm">No rows match this filter.</p>
      )}

      {sessions.length > 0 && (
        <p className="mt-6 text-xs text-muted-foreground text-center">
          Stored on this device or your configured session backend. Up to 50 sessions kept. Letter grades are a coarse
          view of the composite ATS score, not employer feedback.
        </p>
      )}
    </div>
  )
}

function TrackerRow({
  session,
  onDelete,
  onStatusChange,
  isDeleting,
  isUpdating,
}: {
  session: SessionSummary
  onDelete: (id: string) => void
  onStatusChange: (id: string, s: ApplicationStatus) => void
  isDeleting: boolean
  isUpdating: boolean
}) {
  const scoreColor = scoreToColor(session.atsScore)
  const grade = atsScoreToLetterGrade(session.atsScore)
  const status = session.applicationStatus ?? 'evaluating'

  return (
    <div className="rounded-xl border border-border bg-card p-5 card-glow flex flex-col gap-4 sm:flex-row sm:items-stretch group hover:card-glow-strong transition-all">
      <div className="flex items-start gap-4 sm:shrink-0">
        <div className="text-center min-w-[4.5rem]">
          <div className={`text-2xl font-black tabular-nums ${scoreColor}`}>
            {session.atsScore}
            <span className="text-xs text-muted-foreground font-normal block">/100</span>
          </div>
          <div className="mt-1 text-xs font-bold text-muted-foreground border border-border rounded-md py-0.5 px-1.5 inline-block">
            {grade}
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div>
          <h3 className="font-semibold text-foreground">{session.jobTitle}</h3>
          {session.companyName !== 'Unknown Company' && (
            <p className="text-sm text-muted-foreground">@ {session.companyName}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{formatDate(session.createdAt)}</span>
          <span>·</span>
          <span>{roleLabel(session.role)}</span>
        </div>
        {session.jobUrl && (
          <a
            href={session.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-violet-600 hover:text-violet-500 font-medium break-all"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden />
            Posting link
          </a>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:items-end sm:justify-between sm:shrink-0">
        <label className="flex flex-col gap-1 w-full sm:w-44">
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Status</span>
          <select
            value={status}
            disabled={isUpdating}
            onChange={e => onStatusChange(session.id, e.target.value as ApplicationStatus)}
            className={cn(
              'text-sm rounded-lg border border-border bg-background px-2 py-2 font-medium w-full',
              statusBadgeClass(status),
              isUpdating && 'opacity-60'
            )}
            aria-label="Application status"
          >
            {APPLICATION_STATUS_ORDER.map(s => (
              <option key={s} value={s}>
                {APPLICATION_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-center gap-2 justify-end">
          <button
            type="button"
            onClick={() => onDelete(session.id)}
            disabled={isDeleting}
            className="p-2 rounded-lg text-muted-foreground hover:text-red-700 hover:bg-red-50 transition-colors opacity-70 sm:opacity-0 sm:group-hover:opacity-100"
            aria-label="Delete evaluation"
          >
            {isDeleting ? <LoadingSpinner size="sm" /> : <Trash2 className="w-4 h-4" />}
          </button>
          <Link
            href={`/results/${session.id}`}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-sm font-medium text-foreground transition-colors"
          >
            Open
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
