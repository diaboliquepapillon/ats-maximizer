'use client'

import { useState } from 'react'
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react'
import type { AnalysisResult } from '@/types'
import CopyButton from '@/components/shared/CopyButton'
import { cn } from '@/lib/utils'

interface BulletRewriterProps {
  result: AnalysisResult
}

export default function BulletRewriter({ result }: BulletRewriterProps) {
  const [expandedSection, setExpandedSection] = useState<number | null>(0)
  const [activeTab, setActiveTab] = useState<'bullets' | 'summary' | 'skills'>('bullets')

  const tabs = [
    { id: 'bullets' as const, label: 'Experience Bullets', count: result.rewrittenBullets.length },
    { id: 'summary' as const, label: 'Summary', count: result.optimizedSummary.optimized ? 1 : 0 },
    { id: 'skills' as const, label: 'Skills', count: result.optimizedSkills.optimized ? 1 : 0 },
  ].filter(t => t.count > 0)

  if (tabs.length === 0) return null

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <h3 className="text-lg font-semibold mb-5">Rewritten bullets &amp; sections</h3>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 p-1 bg-muted rounded-lg w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-md text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bullets tab */}
      {activeTab === 'bullets' && (
        <div className="space-y-3">
          {result.rewrittenBullets.map((section, si) => (
            <div key={si} className="rounded-lg border border-border overflow-hidden">
              <button
                onClick={() => setExpandedSection(expandedSection === si ? null : si)}
                className="w-full flex items-center justify-between px-4 py-3 bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <span className="font-medium text-sm text-foreground">{section.sectionName}</span>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-xs">{section.bullets.length} bullets</span>
                  {expandedSection === si ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </button>

              {expandedSection === si && (
                <div className="p-4 space-y-4">
                  {section.bullets.map((bullet, bi) => (
                    <div key={bi} className="space-y-2">
                      {/* Before / After */}
                      <div className="grid md:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/15">
                          <div className="flex items-center gap-1.5 mb-2">
                            <span className="text-xs font-medium text-red-700 uppercase tracking-wide">Before</span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">{bullet.original}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/15">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-emerald-700 uppercase tracking-wide">After</span>
                            <CopyButton text={bullet.rewritten} />
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">{bullet.rewritten}</p>
                        </div>
                      </div>
                      {/* Why */}
                      <div className="flex items-start gap-2 p-2 rounded bg-secondary/50">
                        <ArrowRight className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                        <p className="text-xs text-muted-foreground">{bullet.improvement}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Summary tab */}
      {activeTab === 'summary' && result.optimizedSummary.optimized && (
        <OptimizedContentBlock content={result.optimizedSummary} />
      )}

      {/* Skills tab */}
      {activeTab === 'skills' && result.optimizedSkills.optimized && (
        <OptimizedContentBlock content={result.optimizedSkills} />
      )}

      <p className="mt-5 text-xs text-muted-foreground border-t border-border pt-4">
        All rewrites are based exclusively on your provided resume. Review each suggestion carefully
        before using. Never submit content that does not accurately reflect your experience.
      </p>
    </div>
  )
}

function OptimizedContentBlock({
  content,
}: {
  content: { original: string; optimized: string; keywordsAdded: string[]; explanation: string }
}) {
  return (
    <div className="space-y-4">
      {content.original && (
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-xs font-medium text-red-700 uppercase tracking-wide">Original</span>
          </div>
          <div className="p-4 rounded-lg bg-red-500/5 border border-red-500/15 text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {content.original}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Optimised</span>
          <CopyButton text={content.optimized} />
        </div>
        <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/15 text-sm text-foreground whitespace-pre-wrap leading-relaxed">
          {content.optimized}
        </div>
      </div>

      {content.keywordsAdded.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">Keywords naturally incorporated:</p>
          <div className="flex flex-wrap gap-1.5">
            {content.keywordsAdded.map(kw => (
              <span
                key={kw}
                className="text-xs px-2 py-1 rounded-full bg-violet-100 text-violet-800 border border-violet-200"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {content.explanation && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-secondary/50">
          <ArrowRight className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">{content.explanation}</p>
        </div>
      )}
    </div>
  )
}
