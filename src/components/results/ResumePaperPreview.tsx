'use client'

/**
 * Renders plain-text resume output in a clean “paper” layout similar to modern
 * resume builders: centred name + subtitle, then left-aligned sections.
 * Heuristic section detection: short ALL CAPS lines treated as headings.
 */

type PreviewLine =
  | { kind: 'spacer' }
  | { kind: 'name'; text: string }
  | { kind: 'subtitle'; text: string }
  | { kind: 'section'; text: string }
  | { kind: 'body'; text: string }

function isSectionHeader(trimmed: string): boolean {
  if (trimmed.length < 3 || trimmed.length > 52) return false
  if (trimmed === trimmed.toLowerCase()) return false
  const upper = trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed)
  if (!upper) return false
  if (/^\d[\d\s\-+().]*$/.test(trimmed)) return false
  const words = trimmed.split(/\s+/).filter(Boolean)
  if (words.length > 8) return false
  return true
}

export function parseResumeForPreview(text: string): PreviewLine[] {
  const raw = text.replace(/\r\n/g, '\n').split('\n')
  const out: PreviewLine[] = []
  let i = 0

  while (i < raw.length && !raw[i].trim()) {
    out.push({ kind: 'spacer' })
    i++
  }
  if (i < raw.length) {
    out.push({ kind: 'name', text: raw[i].trim() })
    i++
  }
  while (i < raw.length && !raw[i].trim()) {
    out.push({ kind: 'spacer' })
    i++
  }
  if (i < raw.length) {
    const candidate = raw[i].trim()
    if (!isSectionHeader(candidate)) {
      out.push({ kind: 'subtitle', text: candidate })
      i++
    }
  }
  while (i < raw.length) {
    const line = raw[i]
    const t = line.trim()
    if (!t) {
      out.push({ kind: 'spacer' })
      i++
      continue
    }
    if (isSectionHeader(t)) {
      out.push({ kind: 'section', text: t })
    } else {
      out.push({ kind: 'body', text: line })
    }
    i++
  }
  return out
}

export default function ResumePaperPreview({ text, className = '' }: { text: string; className?: string }) {
  const lines = parseResumeForPreview(text)
  let sectionIndex = 0

  return (
    <div
      className={`resume-paper-preview text-slate-800 ${className}`}
      role="article"
      aria-label="Resume preview"
    >
      {lines.map((item, idx) => {
        if (item.kind === 'spacer') {
          return <div key={idx} className="h-2" aria-hidden />
        }
        if (item.kind === 'name') {
          return (
            <h2
              key={idx}
              className="text-center text-xl sm:text-2xl font-bold tracking-[0.12em] uppercase text-slate-900 mb-1"
            >
              {item.text}
            </h2>
          )
        }
        if (item.kind === 'subtitle') {
          return (
            <p key={idx} className="text-center text-sm sm:text-base text-slate-600 font-medium mb-6 px-2">
              {item.text}
            </p>
          )
        }
        if (item.kind === 'section') {
          const si = sectionIndex++
          return (
            <h3
              key={idx}
              className={`text-left text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800 border-b-2 border-violet-200 pb-2 mb-3 ${si === 0 ? 'mt-0' : 'mt-6'}`}
            >
              {item.text}
            </h3>
          )
        }
        return (
          <p key={idx} className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap pl-0.5">
            {item.text}
          </p>
        )
      })}
    </div>
  )
}
