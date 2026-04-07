'use client'

import Link from 'next/link'
import { Printer } from 'lucide-react'
import CopyButton from '@/components/shared/CopyButton'
import ResumePaperPreview from '@/components/results/ResumePaperPreview'

interface OptimizedResumePanelProps {
  text: string
  sessionId: string
}

export default function OptimizedResumePanel({ text, sessionId }: OptimizedResumePanelProps) {
  if (!text?.trim()) return null

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 card-glow mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Preview resume</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Clean, single-column layout — black text on white for ATS and recruiters.
          </p>
        </div>
        <div className="sm:ml-auto flex flex-wrap items-center gap-2">
          <Link
            href={`/results/${sessionId}/print`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold shadow-md shadow-violet-500/25 hover:from-violet-500 hover:to-indigo-500 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden />
            Print / PDF
          </Link>
          <CopyButton text={text} label="Copy full resume" />
        </div>
      </div>

      <div className="resume-paper-shadow rounded-2xl bg-white border border-slate-200/90 overflow-hidden">
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-violet-50/40 px-4 py-2.5 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-violet-500" aria-hidden />
          <span className="text-xs font-medium text-slate-600">Live preview</span>
        </div>
        <div className="px-6 sm:px-10 py-8 sm:py-10 max-h-[min(70vh,780px)] overflow-y-auto">
          <ResumePaperPreview text={text} />
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4">
        Verify every line against your real experience before you apply. Copy downloads the same plain text
        shown here.
      </p>
    </div>
  )
}
