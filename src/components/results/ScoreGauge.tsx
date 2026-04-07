'use client'

import { useEffect, useRef } from 'react'
import type { AnalysisResult } from '@/types'
import { scoreToLabel } from '@/lib/utils'

interface ScoreGaugeProps {
  result: AnalysisResult
}

export default function ScoreGauge({ result }: ScoreGaugeProps) {
  const { atsScore, jobTitle, companyName, alignmentLevel } = result
  const arcRef = useRef<SVGCircleElement>(null)

  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (atsScore / 100) * circumference

  useEffect(() => {
    if (arcRef.current) {
      arcRef.current.style.setProperty('--target-offset', `${offset}`)
      arcRef.current.style.strokeDashoffset = `${offset}`
    }
  }, [offset])

  const color =
    atsScore >= 75
      ? '#4ade80'
      : atsScore >= 55
      ? '#facc15'
      : atsScore >= 35
      ? '#fb923c'
      : '#f87171'

  const alignmentColors: Record<string, string> = {
    strong: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    moderate: 'text-amber-800 bg-amber-50 border-amber-200',
    weak: 'text-orange-800 bg-orange-50 border-orange-200',
    poor: 'text-red-800 bg-red-50 border-red-200',
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow flex flex-col items-center justify-center text-center">
      {/* SVG gauge */}
      <div className="relative w-36 h-36 mb-4">
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full -rotate-90"
          aria-label={`ATS Score: ${atsScore} out of 100`}
        >
          {/* Track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="hsl(220 13% 91%)"
            strokeWidth="10"
          />
          {/* Score arc */}
          <circle
            ref={arcRef}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            className="score-arc transition-all"
            style={{ '--target-offset': offset } as React.CSSProperties}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black" style={{ color }}>
            {atsScore}
          </span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>

      {/* Job info */}
      <h2 className="font-bold text-foreground text-lg leading-tight">{jobTitle}</h2>
      {companyName !== 'Unknown Company' && (
        <p className="text-sm text-muted-foreground">{companyName}</p>
      )}

      {/* Alignment badge */}
      <div
        className={`mt-3 inline-flex items-center px-3 py-1 rounded-full border text-sm font-semibold ${alignmentColors[alignmentLevel]}`}
      >
        {scoreToLabel(atsScore)}
      </div>

      {/* Keyword coverage bar */}
      <div className="w-full mt-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Keyword Coverage</span>
          <span>{result.keywordCoverage}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-1000"
            style={{ width: `${result.keywordCoverage}%` }}
          />
        </div>
      </div>

      {/* Top missing skills */}
      {result.topMissingSkills.length > 0 && (
        <div className="w-full mt-4 text-left">
          <p className="text-xs font-medium text-muted-foreground mb-2">Top Missing Skills:</p>
          <div className="flex flex-wrap gap-1.5">
            {result.topMissingSkills.map((skill) => (
              <span
                key={skill}
                className="text-xs px-2 py-1 rounded-full bg-red-50 text-red-800 border border-red-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
