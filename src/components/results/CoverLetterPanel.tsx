'use client'

import { useState } from 'react'
import type { CoverLetterVersion } from '@/types'
import CopyButton from '@/components/shared/CopyButton'
import { cn } from '@/lib/utils'

interface CoverLetterPanelProps {
  versions: CoverLetterVersion[]
}

const VARIANT_LABELS: Record<string, { label: string; desc: string }> = {
  tailored: { label: 'Tailored', desc: 'Insight-led opening · role-aligned' },
  concise: { label: 'Concise', desc: '~150–200 words' },
  standard: { label: 'Standard', desc: '~250–350 words' },
  strong: { label: 'Strong', desc: '~400–500 words' },
}

export default function CoverLetterPanel({ versions }: CoverLetterPanelProps) {
  const [active, setActive] = useState<string>(versions[0]?.variant ?? 'tailored')
  const current = versions.find(v => v.variant === active)
  const single = versions.length === 1

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <h3 className="text-lg font-semibold mb-5">
        {single && versions[0]?.variant === 'tailored'
          ? 'Tailored Cover Letter'
          : 'Cover Letters'}
      </h3>

      {/* Version selector (hidden for single tailored letter) */}
      {!single && (
        <div className="flex gap-2 mb-5 flex-wrap">
          {versions.map(v => {
            const meta = VARIANT_LABELS[v.variant] ?? { label: v.variant, desc: '' }
            return (
              <button
                key={v.variant}
                onClick={() => setActive(v.variant)}
                className={cn(
                  'flex-1 min-w-[120px] py-2.5 px-4 rounded-lg border text-sm font-medium transition-all',
                  active === v.variant
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:bg-secondary'
                )}
              >
                <div>{meta.label}</div>
                <div className="text-xs opacity-70 mt-0.5">{meta.desc}</div>
              </button>
            )
          })}
        </div>
      )}

      {/* Content */}
      {current && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted-foreground">{current.wordCount} words</span>
            <CopyButton text={current.content} label="Copy letter" />
          </div>
          <div className="p-4 rounded-lg border border-border bg-secondary/30 text-sm text-foreground whitespace-pre-wrap leading-relaxed font-mono">
            {current.content}
          </div>
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-4">
        Grounded in your resume and optional notes only. The opening avoids generic application
        lines; review every claim before you send.
      </p>
    </div>
  )
}
