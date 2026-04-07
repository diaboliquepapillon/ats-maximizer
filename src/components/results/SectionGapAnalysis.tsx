import { CheckCircle2, TrendingUp, AlertTriangle, XCircle } from 'lucide-react'
import type { SectionGap } from '@/types'

interface SectionGapAnalysisProps {
  gaps: SectionGap[]
}

export default function SectionGapAnalysis({ gaps }: SectionGapAnalysisProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <h3 className="text-lg font-semibold mb-5">Section-by-Section Gap Analysis</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {gaps.map((gap, i) => (
          <GapCard key={i} gap={gap} />
        ))}
      </div>
    </div>
  )
}

function GapCard({ gap }: { gap: SectionGap }) {
  const statusConfig = {
    strong: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
      border: 'border-emerald-200',
      badge: 'bg-emerald-50 text-emerald-800',
      label: 'Strong',
    },
    'needs-improvement': {
      icon: <TrendingUp className="w-4 h-4 text-amber-600" />,
      border: 'border-amber-200',
      badge: 'bg-amber-50 text-amber-900',
      label: 'Needs Improvement',
    },
    weak: {
      icon: <AlertTriangle className="w-4 h-4 text-orange-600" />,
      border: 'border-orange-200',
      badge: 'bg-orange-50 text-orange-900',
      label: 'Weak',
    },
    missing: {
      icon: <XCircle className="w-4 h-4 text-red-600" />,
      border: 'border-red-200',
      badge: 'bg-red-50 text-red-800',
      label: 'Missing',
    },
  }[gap.status]

  return (
    <div className={`rounded-lg border ${statusConfig.border} bg-secondary/30 p-4`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-foreground flex items-center gap-2">
          {statusConfig.icon}
          {gap.section}
        </h4>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig.badge}`}>
          {statusConfig.label}
        </span>
      </div>

      {gap.presentItems.length > 0 && (
        <div className="mb-2">
          <p className="text-xs text-muted-foreground mb-1">Present:</p>
          <div className="flex flex-wrap gap-1">
            {gap.presentItems.map(item => (
              <span key={item} className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-100">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {gap.missingItems.length > 0 && (
        <div className="mb-2">
          <p className="text-xs text-muted-foreground mb-1">Missing:</p>
          <div className="flex flex-wrap gap-1">
            {gap.missingItems.map(item => (
              <span key={item} className="text-xs px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-100">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {gap.suggestion && (
        <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border/50">
          {gap.suggestion}
        </p>
      )}
    </div>
  )
}
