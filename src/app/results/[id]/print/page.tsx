'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import type { AnalysisSession } from '@/types'
import { normalizeSession } from '@/lib/sessionNormalize'
import { ArrowLeft, Printer } from 'lucide-react'
import ResumePaperPreview from '@/components/results/ResumePaperPreview'

export default function PrintResumePage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params.id as string
  const [text, setText] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`)
        const data = await res.json()
        if (!res.ok || !data.session) throw new Error('Not found')
        const session = normalizeSession(data.session as AnalysisSession)
        const body =
          session.result.optimizedFullResume?.trim() ||
          [
            session.result.optimizedSummary?.optimized,
            session.result.optimizedSkills?.optimized,
            ...session.result.rewrittenBullets.flatMap(s =>
              s.bullets.map(b => `• ${b.rewritten}`)
            ),
          ]
            .filter(Boolean)
            .join('\n\n')
        if (!cancelled) setText(body || 'No optimised resume text in this session.')
      } catch {
        if (!cancelled) setText(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [sessionId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-gray-900 print:hidden">
        <p className="text-sm">Loading…</p>
      </div>
    )
  }

  if (text === null) {
    return (
      <div className="min-h-screen p-8 bg-white text-gray-900">
        <p className="mb-4">Session not found.</p>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="text-violet-700 underline print:hidden"
        >
          Back to dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 print:min-h-0">
      <div className="no-print border-b border-gray-200 bg-gray-50 px-4 py-3 flex flex-wrap items-center gap-3 print:hidden">
        <Link
          href={`/results/${sessionId}`}
          className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden />
          Back to results
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 text-white px-4 py-2 text-sm font-medium hover:bg-violet-700"
        >
          <Printer className="w-4 h-4" aria-hidden />
          Print or save as PDF
        </button>
        <p className="text-xs text-gray-500 w-full sm:w-auto">
          Use your browser’s print dialog — choose &quot;Save as PDF&quot; for a file.
        </p>
      </div>
      <article className="max-w-3xl mx-auto px-6 py-8 print:py-4 print:px-4 print:max-w-none">
        <div className="resume-paper-shadow rounded-2xl border border-slate-200 bg-white px-6 sm:px-10 py-8 print:shadow-none print:border-0 print:rounded-none print:px-0">
          <ResumePaperPreview text={text} />
        </div>
      </article>
    </div>
  )
}
