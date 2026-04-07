import { MessageSquare } from 'lucide-react'
import CopyButton from '@/components/shared/CopyButton'

interface InterviewPanelProps {
  points: string[]
}

export default function InterviewPanel({ points }: InterviewPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Interview Talking Points
        </h3>
        <CopyButton text={points.map((p, i) => `${i + 1}. ${p}`).join('\n\n')} label="Copy all" />
      </div>

      <div className="space-y-4">
        {points.map((point, i) => (
          <div key={i} className="flex gap-4 p-4 rounded-lg border border-border bg-secondary/30">
            <div className="w-7 h-7 rounded-full bg-primary/15 text-primary text-sm font-bold flex items-center justify-center shrink-0">
              {i + 1}
            </div>
            <div className="flex-1">
              <p className="text-sm text-foreground leading-relaxed">{point}</p>
              <CopyButton text={point} className="mt-2" />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-4">
        These talking points are grounded in your resume. Adapt them in your own voice. For skill
        gaps, the suggested bridges reflect honest positioning — not fabricated expertise.
      </p>
    </div>
  )
}
