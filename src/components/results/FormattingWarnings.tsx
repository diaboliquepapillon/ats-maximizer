import { AlertTriangle, XCircle, Info } from 'lucide-react'
import type { FormattingWarning } from '@/types'

interface FormattingWarningsProps {
  warnings: FormattingWarning[]
}

export default function FormattingWarnings({ warnings }: FormattingWarningsProps) {
  const errors = warnings.filter(w => w.severity === 'error')
  const warningItems = warnings.filter(w => w.severity === 'warning')
  const infoItems = warnings.filter(w => w.severity === 'info')

  return (
    <div className="rounded-xl border border-border bg-card p-6 card-glow mb-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold">Formatting Checks</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {errors.length > 0 && (
            <span className="flex items-center gap-1 text-red-700">
              <XCircle className="w-3.5 h-3.5" />
              {errors.length} error{errors.length !== 1 ? 's' : ''}
            </span>
          )}
          {warningItems.length > 0 && (
            <span className="flex items-center gap-1 text-amber-700">
              <AlertTriangle className="w-3.5 h-3.5" />
              {warningItems.length} warning{warningItems.length !== 1 ? 's' : ''}
            </span>
          )}
          {infoItems.length > 0 && (
            <span className="flex items-center gap-1 text-blue-700">
              <Info className="w-3.5 h-3.5" />
              {infoItems.length} info
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {[...errors, ...warningItems, ...infoItems].map((warning, i) => (
          <WarningItem key={i} warning={warning} />
        ))}
      </div>

      <p className="mt-4 text-xs text-muted-foreground border-t border-border pt-4">
        Formatting checks are heuristic and based on pasted plain text. Results may not reflect
        the actual formatting of your PDF or Word document. Always test with the actual file.
      </p>
    </div>
  )
}

function WarningItem({ warning }: { warning: FormattingWarning }) {
  const styles = {
    error: {
      container: 'border-red-200 bg-red-50',
      icon: <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />,
      label: 'text-red-800',
    },
    warning: {
      container: 'border-amber-200 bg-amber-50',
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />,
      label: 'text-amber-900',
    },
    info: {
      container: 'border-blue-200 bg-blue-50',
      icon: <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />,
      label: 'text-blue-900',
    },
  }[warning.severity]

  return (
    <div className={`flex gap-3 p-3 rounded-lg border ${styles.container}`}>
      {styles.icon}
      <div>
        <p className={`text-sm font-medium ${styles.label}`}>{warning.message}</p>
        <p className="text-xs text-muted-foreground mt-1">{warning.suggestion}</p>
      </div>
    </div>
  )
}
