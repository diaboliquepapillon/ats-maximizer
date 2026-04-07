'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, Search } from 'lucide-react'
import type { AnalysisResult } from '@/types'
import CopyButton from '@/components/shared/CopyButton'

interface KeywordsPanelProps {
  result: AnalysisResult
}

export default function KeywordsPanel({ result }: KeywordsPanelProps) {
  const [filter, setFilter] = useState('')

  const filteredMatched = result.matchedKeywords.filter(k =>
    k.toLowerCase().includes(filter.toLowerCase())
  )
  const filteredMissing = result.missingKeywords.filter(k =>
    k.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <h3 className="text-lg font-semibold">Keyword Analysis</h3>
        <div className="sm:ml-auto flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            {result.matchedKeywords.length} matched
          </span>
          <span className="flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-red-600" />
            {result.missingKeywords.length} missing
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Filter keywords..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Matched */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Matched Keywords
            </h4>
            <CopyButton text={filteredMatched.join(', ')} label="Copy all" />
          </div>
          <div className="flex flex-wrap gap-2 min-h-[60px]">
            {filteredMatched.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No matches found</p>
            ) : (
              filteredMatched.map(kw => (
                <span
                  key={kw}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium"
                >
                  {kw}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Missing */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-red-800 flex items-center gap-1.5">
              <XCircle className="w-4 h-4" />
              Missing Keywords
            </h4>
            <CopyButton text={filteredMissing.join(', ')} label="Copy all" />
          </div>
          <div className="flex flex-wrap gap-2 min-h-[60px]">
            {filteredMissing.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No gaps detected</p>
            ) : (
              filteredMissing.map(kw => (
                <span
                  key={kw}
                  className="text-xs px-2.5 py-1.5 rounded-full bg-red-50 text-red-800 border border-red-200 font-medium"
                >
                  {kw}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {(result.overusedOrRedundantTerms ?? []).length > 0 && (
        <div className="mt-6 pt-4 border-t border-border">
          <h4 className="text-sm font-medium text-amber-800 mb-2">Overused / redundant terms</h4>
          <p className="text-xs text-muted-foreground mb-3">
            Repeated JD tokens or weak filler — tighten wording or swap for specifics where you can.
          </p>
          <div className="flex flex-wrap gap-2">
            {(result.overusedOrRedundantTerms ?? []).map(term => (
              <span
                key={term}
                className="text-xs px-2.5 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-medium"
              >
                {term}
              </span>
            ))}
          </div>
        </div>
      )}

      {result.missingKeywords.length > 0 && (
        <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-4">
          <strong className="text-foreground">Note:</strong> Only add missing keywords to your resume if they
          genuinely reflect your skills and experience. Never keyword-stuff or claim tools you have not used.
        </p>
      )}
    </div>
  )
}
