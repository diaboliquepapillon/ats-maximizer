// ============================================================
// ATS Formatting Checker — heuristic analysis of pasted text
// ============================================================
import type { FormattingWarning } from '@/types'

export interface CheckFormattingOptions {
  /** When already computed (e.g. hybrid scorer), avoids a second full-resume lowercase pass */
  resumeLower?: string
}

/** Detect ATS-unfriendly formatting issues in pasted resume text */
export function checkFormatting(
  resumeText: string,
  options?: CheckFormattingOptions
): {
  warnings: FormattingWarning[]
  score: number
} {
  const warnings: FormattingWarning[] = []
  let score = 100

  // Check for emoji / unicode symbols
  const emojiPattern = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{FE00}-\u{FEFF}]/gu
  if (emojiPattern.test(resumeText)) {
    warnings.push({
      type: 'emojis',
      severity: 'error',
      message: 'Emojis or special Unicode symbols detected.',
      suggestion:
        'Remove all emojis and decorative symbols. Many ATS systems strip or misread them, breaking keyword parsing.',
    })
    score -= 15
  }

  const lines = resumeText.split('\n')

  // Check for table-like formatting (multiple pipe characters)
  const pipeLines = lines.filter(l => (l.match(/\|/g) ?? []).length >= 2)
  if (pipeLines.length >= 2) {
    warnings.push({
      type: 'tables',
      severity: 'error',
      message: `Table formatting detected (${pipeLines.length} rows with | delimiters).`,
      suggestion:
        'Replace tables with plain bullet lists. ATS parsers often garble table content, causing keywords to be missed.',
    })
    score -= 20
  }

  // Check for multi-column layout (many consecutive lines of similar short length)
  let shortLineClusters = 0
  let consecutiveShort = 0
  for (const line of lines) {
    if (line.trim().length > 0 && line.trim().length < 30) {
      consecutiveShort++
      if (consecutiveShort >= 4) shortLineClusters++
    } else {
      consecutiveShort = 0
    }
  }
  if (shortLineClusters >= 3) {
    warnings.push({
      type: 'columns',
      severity: 'warning',
      message: 'Possible multi-column layout detected based on many short adjacent lines.',
      suggestion:
        'Use a single-column layout for ATS compatibility. Multi-column PDFs are often read left-to-right, jumbling content.',
    })
    score -= 10
  }

  // Check for missing standard sections
  const lowerText = options?.resumeLower ?? resumeText.toLowerCase()
  const requiredSections = [
    { key: 'experience', label: 'Work Experience' },
    { key: 'education', label: 'Education' },
    { key: 'skills', label: 'Skills' },
  ]
  for (const section of requiredSections) {
    if (!lowerText.includes(section.key)) {
      warnings.push({
        type: 'missing-section',
        severity: 'error',
        message: `Standard section "${section.label}" not detected.`,
        suggestion: `Add a clearly labeled "${section.label}" heading. ATS systems use these headings to parse your resume into structured fields.`,
      })
      score -= 12
    }
  }

  // Check for contact info
  const hasEmail = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/.test(resumeText)
  const hasPhone = /(\+?[\d\s\-().]{10,15})/.test(resumeText)
  if (!hasEmail && !hasPhone) {
    warnings.push({
      type: 'no-contact',
      severity: 'warning',
      message: 'No email or phone number detected.',
      suggestion:
        'Include your email and phone number at the top of your resume. ATS systems parse these to populate applicant records.',
    })
    score -= 8
  }

  // Check for inconsistent date formats
  const dateFormats = [
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b/g,
    /\b\d{1,2}\/\d{4}\b/g,
    /\b\d{4}\s*[-–]\s*\d{4}\b/g,
    /\b\d{4}\s*[-–]\s*(Present|Current|Now)\b/gi,
  ]
  const foundFormats = dateFormats.filter(p => p.test(resumeText))
  if (foundFormats.length >= 3) {
    warnings.push({
      type: 'date-inconsistency',
      severity: 'warning',
      message: 'Multiple date formats detected (e.g. "Jan 2023" and "01/2023").',
      suggestion:
        'Standardize all dates to one format (e.g. "Jan 2023 – Present"). Inconsistent formats can confuse ATS date parsers.',
    })
    score -= 5
  }

  // Check for excessive length (>2 pages approx — ~1000 words for 2 pages)
  const wordCount = resumeText.split(/\s+/).length
  if (wordCount > 1000) {
    warnings.push({
      type: 'excessive-length',
      severity: 'info',
      message: `Resume appears long (~${wordCount} words, estimated ${Math.ceil(wordCount / 500)} pages).`,
      suggestion:
        'For most roles, keep your resume to 1–2 pages. Prioritize relevance over completeness. ATS systems read everything, but human reviewers often skim.',
    })
    score -= 5
  }

  // Detect all-caps text blocks (often indicate graphics / infographic sections)
  const capsLines = lines.filter(l => {
    const trimmed = l.trim()
    return trimmed.length > 10 && trimmed === trimmed.toUpperCase() && /[A-Z]{5,}/.test(trimmed)
  })
  if (capsLines.length > 3) {
    warnings.push({
      type: 'graphics',
      severity: 'warning',
      message: `${capsLines.length} lines of all-caps text detected — may indicate graphical or infographic elements.`,
      suggestion:
        'Avoid decorative banners, icons, or graphics-heavy sections. Use plain text with standard headings.',
    })
    score -= 8
  }

  // Detect header/footer indicators (page numbers, repeated text)
  const shortRepeatLines = lines.filter(
    l => l.trim().length > 0 && l.trim().length < 15
  )
  if (shortRepeatLines.length > lines.length * 0.3 && lines.length > 20) {
    warnings.push({
      type: 'header-footer',
      severity: 'info',
      message: 'Many very short lines detected — may include header/footer or page number text.',
      suggestion:
        'Remove headers, footers, and page numbers when pasting or converting to plain text for ATS submission.',
    })
    score -= 3
  }

  return {
    warnings,
    score: Math.max(0, Math.min(100, score)),
  }
}
