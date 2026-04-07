'use client'

import { Download, FileText } from 'lucide-react'
import type { AnalysisResult } from '@/types'
import { generatePlainTextExport, generateMarkdownExport } from '@/lib/utils'

interface ExportButtonsProps {
  result: AnalysisResult
}

export default function ExportButtons({ result }: ExportButtonsProps) {
  const handleDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const slug = result.jobTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 30)

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      <button
        type="button"
        onClick={() =>
          handleDownload(
            generatePlainTextExport(result),
            `ats-analysis-${slug}.txt`,
            'text/plain'
          )
        }
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all"
      >
        <Download className="w-4 h-4" />
        Download Plain Text
      </button>

      <button
        type="button"
        onClick={() =>
          handleDownload(
            generateMarkdownExport(result),
            `ats-analysis-${slug}.md`,
            'text/markdown'
          )
        }
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all"
      >
        <FileText className="w-4 h-4" />
        Export Markdown
      </button>
    </div>
  )
}
