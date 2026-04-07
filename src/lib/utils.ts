import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { AnalysisResult, ScoreBlockerDimension } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format a UTC ISO string to human-readable date */
export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Truncate text to a max length with ellipsis */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}

/** Score to color class */
export function scoreToColor(score: number): string {
  if (score >= 75) return 'text-emerald-700'
  if (score >= 55) return 'text-amber-700'
  if (score >= 35) return 'text-orange-700'
  return 'text-red-700'
}

export function scoreToBg(score: number): string {
  if (score >= 75) return 'bg-emerald-500'
  if (score >= 55) return 'bg-amber-500'
  if (score >= 35) return 'bg-orange-500'
  return 'bg-red-500'
}

export function scoreToLabel(score: number): string {
  if (score >= 75) return 'Strong Match'
  if (score >= 55) return 'Moderate Match'
  if (score >= 35) return 'Weak Match'
  return 'Poor Match'
}

/** Coarse letter tier for composite ATS score (0–100), for tracker-style reporting */
export function atsScoreToLetterGrade(score: number): string {
  if (score >= 85) return 'A'
  if (score >= 75) return 'B'
  if (score >= 65) return 'C'
  if (score >= 55) return 'D'
  return 'F'
}

/** Alignment level label */
export function alignmentToColor(level: string): string {
  switch (level) {
    case 'strong': return 'text-emerald-700'
    case 'moderate': return 'text-amber-700'
    case 'weak': return 'text-orange-700'
    case 'poor': return 'text-red-700'
    default: return 'text-slate-500'
  }
}

/** Role display name */
export function roleLabel(role: string): string {
  const labels: Record<string, string> = {
    'it-support': 'IT Support',
    'data-analyst': 'Data Analyst',
    'data-scientist': 'Data Scientist',
    'software-engineer': 'Software Engineer',
    'customer-support': 'Customer Support',
    'generic': 'Generic',
  }
  return labels[role] ?? role
}

/** Tone display name */
export function toneLabel(tone: string): string {
  const labels: Record<string, string> = {
    corporate: 'Corporate',
    confident: 'Confident',
    graduate: 'Graduate / Junior',
    technical: 'Technical',
  }
  return labels[tone] ?? tone
}

const BLOCKER_DIM_LABELS: Record<ScoreBlockerDimension, string> = {
  keywordMatch: 'Keyword match (35%)',
  requiredSkills: 'Skills alignment (20%)',
  toolPlatformMatch: 'Tools & platforms (15%)',
  responsibilityAlignment: 'Responsibilities (10%)',
  formattingReadability: 'Formatting & readability (10%)',
  seniorityAlignment: 'Seniority fit (10%)',
}

function jdHasExportableContent(r: AnalysisResult): boolean {
  const j = r.jdIntelligence
  if (!j) return false
  return (
    j.coreResponsibilities.length > 0 ||
    j.requiredSkills.length > 0 ||
    j.preferredSkills.length > 0 ||
    j.tools.length > 0 ||
    j.softSkills.length > 0 ||
    Boolean(j.senioritySignals?.trim()) ||
    j.implicitExpectations.length > 0 ||
    j.keywordImportance.length > 0 ||
    j.repeatedKeywords.length > 0
  )
}

function diagnosticHasExportableContent(r: AnalysisResult): boolean {
  const d = r.resumeDiagnostic
  if (!d) return false
  return (
    d.strengths.length > 0 ||
    d.gaps.length > 0 ||
    d.underutilizedExperience.length > 0 ||
    d.redFlags.length > 0
  )
}

/** Generate plain text export from analysis result (Phase 7 order + strategist sections). */
export function generatePlainTextExport(result: AnalysisResult): string {
  const lines: string[] = []

  lines.push('ATS ELITE RESUME & COVER LETTER GENERATOR — REPORT')
  lines.push('='.repeat(60))
  lines.push(`Job Title: ${result.jobTitle}`)
  lines.push(`Company: ${result.companyName}`)
  lines.push(`ATS Score: ${result.atsScore}/100 (${scoreToLabel(result.atsScore)})`)
  lines.push(`Alignment: ${result.alignmentLevel.toUpperCase()}`)
  lines.push('')

  lines.push('SCORE BREAKDOWN')
  lines.push('-'.repeat(40))
  const sb = result.scoreBreakdown
  lines.push(`  Keyword Match (35%):            ${sb.keywordMatch}/100`)
  lines.push(`  Skills Alignment (20%):         ${sb.requiredSkills}/100`)
  lines.push(`  Tools & Platforms (15%):        ${sb.toolPlatformMatch}/100`)
  lines.push(`  Responsibilities Match (10%): ${sb.responsibilityAlignment}/100`)
  lines.push(`  Formatting & Readability (10%): ${sb.formattingReadability}/100`)
  lines.push(`  Seniority Alignment (10%):    ${sb.seniorityAlignment ?? 0}/100`)
  lines.push('')

  appendScoreBlockersPlain(lines, result)
  appendJdIntelligencePlain(lines, result)
  appendResumeDiagnosticPlain(lines, result)

  lines.push('KEYWORD GAP')
  lines.push('-'.repeat(40))
  const matched = result.matchedKeywords ?? []
  const missing = result.missingKeywords ?? []
  const overused = result.overusedOrRedundantTerms ?? []
  lines.push(`Matched: ${matched.join(', ') || 'None found'}`)
  lines.push(`Missing: ${missing.join(', ') || 'None'}`)
  if (overused.length > 0) {
    lines.push(`Overused / redundant (review): ${overused.join(', ')}`)
  }
  lines.push('')

  appendKeywordPlacementPlain(lines, result)

  const suggestions = result.improvementSuggestions ?? []
  if (suggestions.length > 0) {
    lines.push('FURTHER IMPROVEMENTS')
    lines.push('-'.repeat(40))
    suggestions.forEach((s, i) => lines.push(`${i + 1}. ${s}`))
    lines.push('')
  }

  const formattingWarnings = result.formattingWarnings ?? []
  if (formattingWarnings.length > 0) {
    lines.push('FORMATTING & ATS WARNINGS')
    lines.push('-'.repeat(40))
    formattingWarnings.forEach(w => {
      lines.push(`[${w.severity.toUpperCase()}] ${w.message}`)
      lines.push(`  Suggestion: ${w.suggestion}`)
      lines.push('')
    })
  }

  const gaps = result.sectionGapAnalysis ?? []
  if (gaps.length > 0) {
    lines.push('SECTION GAP ANALYSIS')
    lines.push('-'.repeat(40))
    for (const g of gaps) {
      lines.push(`\n${g.section} (${g.status})`)
      if (g.presentItems.length) lines.push(`  Present: ${g.presentItems.join('; ')}`)
      if (g.missingItems.length) lines.push(`  Missing: ${g.missingItems.join('; ')}`)
      lines.push(`  Suggestion: ${g.suggestion}`)
    }
    lines.push('')
  }

  if (result.optimizedFullResume?.trim()) {
    lines.push('OPTIMISED FULL RESUME (1 PAGE)')
    lines.push('-'.repeat(40))
    lines.push(result.optimizedFullResume)
    lines.push('')
  }

  if (result.optimizedSummary?.optimized) {
    lines.push('OPTIMISED PROFESSIONAL SUMMARY')
    lines.push('-'.repeat(40))
    lines.push(result.optimizedSummary.optimized)
    lines.push('')
  }

  if (result.optimizedSkills?.optimized) {
    lines.push('OPTIMISED SKILLS SECTION')
    lines.push('-'.repeat(40))
    lines.push(result.optimizedSkills.optimized)
    lines.push('')
  }

  const rewritten = result.rewrittenBullets ?? []
  if (rewritten.length > 0) {
    lines.push('REWRITTEN EXPERIENCE BULLETS')
    lines.push('-'.repeat(40))
    for (const section of rewritten) {
      lines.push(`\n[${section.sectionName}]`)
      for (const bullet of section.bullets) {
        lines.push(`  Before: ${bullet.original}`)
        lines.push(`  After:  ${bullet.rewritten}`)
        lines.push(`  Why:    ${bullet.improvement}`)
        lines.push('')
      }
    }
  }

  const covers = result.coverLetterVersions ?? []
  if (covers.length > 0) {
    lines.push('COVER LETTER')
    lines.push('-'.repeat(40))
    for (const cv of covers) {
      lines.push(`\n--- ${cv.variant.toUpperCase()} (${cv.wordCount} words) ---`)
      lines.push(cv.content)
      lines.push('')
    }
  }

  const talking = result.interviewTalkingPoints ?? []
  if (talking.length > 0) {
    lines.push('INTERVIEW TALKING POINTS')
    lines.push('-'.repeat(40))
    talking.forEach((point, i) => {
      lines.push(`${i + 1}. ${point}`)
    })
    lines.push('')
  }

  lines.push('-'.repeat(60))
  lines.push('DISCLAIMER: ATS scoring is an estimate. No hiring outcomes')
  lines.push('are guaranteed. Verify all generated content for accuracy.')
  lines.push(`Generated: ${new Date().toISOString()}`)

  return lines.join('\n')
}

/** Generate markdown export (Phase 7 order + strategist sections). */
export function generateMarkdownExport(result: AnalysisResult): string {
  const lines: string[] = []

  lines.push('# ATS Elite — Analysis Report')
  lines.push('')
  lines.push(`**Job Title:** ${result.jobTitle}  `)
  lines.push(`**Company:** ${result.companyName}  `)
  lines.push(`**ATS Score:** ${result.atsScore}/100 — ${scoreToLabel(result.atsScore)}  `)
  lines.push(`**Alignment:** ${result.alignmentLevel.toUpperCase()}`)
  lines.push('')

  lines.push('## Score Breakdown')
  lines.push('')
  lines.push('| Category | Score | Weight |')
  lines.push('|----------|-------|--------|')
  const sb = result.scoreBreakdown
  lines.push(`| Keyword Match | ${sb.keywordMatch}/100 | 35% |`)
  lines.push(`| Skills Alignment | ${sb.requiredSkills}/100 | 20% |`)
  lines.push(`| Tools & Platforms | ${sb.toolPlatformMatch}/100 | 15% |`)
  lines.push(`| Responsibilities Match | ${sb.responsibilityAlignment}/100 | 10% |`)
  lines.push(`| Formatting & Readability | ${sb.formattingReadability}/100 | 10% |`)
  lines.push(`| Seniority Alignment | ${sb.seniorityAlignment ?? 0}/100 | 10% |`)
  lines.push('')

  appendScoreBlockersMarkdown(lines, result)
  appendJdIntelligenceMarkdown(lines, result)
  appendResumeDiagnosticMarkdown(lines, result)

  lines.push('## Keyword gap')
  lines.push('')
  const matched = result.matchedKeywords ?? []
  const missing = result.missingKeywords ?? []
  const overused = result.overusedOrRedundantTerms ?? []
  lines.push('**Matched:** ' + (matched.map(k => `\`${k}\``).join(' ') || '_None found_'))
  lines.push('')
  lines.push('**Missing:** ' + (missing.map(k => `\`${k}\``).join(' ') || '_None_'))
  lines.push('')
  if (overused.length > 0) {
    lines.push('**Overused / redundant:** ' + overused.map(k => `\`${k}\``).join(' '))
    lines.push('')
  }

  appendKeywordPlacementMarkdown(lines, result)

  const suggestions = result.improvementSuggestions ?? []
  if (suggestions.length > 0) {
    lines.push('## Further improvements')
    lines.push('')
    suggestions.forEach(s => lines.push(`- ${s}`))
    lines.push('')
  }

  const formattingWarnings = result.formattingWarnings ?? []
  if (formattingWarnings.length > 0) {
    lines.push('## Formatting & ATS warnings')
    lines.push('')
    formattingWarnings.forEach(w => {
      lines.push(`- **${w.severity}** (${w.type}): ${w.message} — _${w.suggestion}_`)
    })
    lines.push('')
  }

  const sectionGaps = result.sectionGapAnalysis ?? []
  if (sectionGaps.length > 0) {
    lines.push('## Section gap analysis')
    lines.push('')
    for (const g of sectionGaps) {
      lines.push(`### ${g.section} — _${g.status}_`)
      lines.push('')
      if (g.presentItems.length) lines.push(`- **Present:** ${g.presentItems.join(', ')}`)
      if (g.missingItems.length) lines.push(`- **Missing:** ${g.missingItems.join(', ')}`)
      lines.push(`- **Suggestion:** ${g.suggestion}`)
      lines.push('')
    }
  }

  if (result.optimizedFullResume?.trim()) {
    lines.push('## Optimised full resume (1 page)')
    lines.push('')
    lines.push('```')
    lines.push(result.optimizedFullResume)
    lines.push('```')
    lines.push('')
  }

  if (result.optimizedSummary?.optimized) {
    lines.push('## Optimised professional summary')
    lines.push('')
    lines.push(result.optimizedSummary.optimized)
    lines.push('')
    lines.push(`> **Why:** ${result.optimizedSummary.explanation}`)
    lines.push('')
  }

  if (result.optimizedSkills?.optimized) {
    lines.push('## Optimised skills section')
    lines.push('')
    lines.push(result.optimizedSkills.optimized)
    lines.push('')
  }

  const rewritten = result.rewrittenBullets ?? []
  if (rewritten.length > 0) {
    lines.push('## Rewritten experience bullets')
    lines.push('')
    for (const section of rewritten) {
      lines.push(`### ${section.sectionName}`)
      lines.push('')
      for (const bullet of section.bullets) {
        lines.push(`**Before:** ${bullet.original}  `)
        lines.push(`**After:** ${bullet.rewritten}  `)
        lines.push(`**Why:** _${bullet.improvement}_`)
        lines.push('')
      }
    }
  }

  const covers = result.coverLetterVersions ?? []
  if (covers.length > 0) {
    lines.push('## Cover letters')
    lines.push('')
    for (const cv of covers) {
      lines.push(`### ${cv.variant.charAt(0).toUpperCase() + cv.variant.slice(1)} (${cv.wordCount} words)`)
      lines.push('')
      lines.push(cv.content)
      lines.push('')
    }
  }

  const talking = result.interviewTalkingPoints ?? []
  if (talking.length > 0) {
    lines.push('## Interview talking points')
    lines.push('')
    talking.forEach((point, i) => {
      lines.push(`${i + 1}. ${point}`)
    })
    lines.push('')
  }

  lines.push('---')
  lines.push('')
  lines.push('> **Disclaimer:** ATS scoring is an estimate. No hiring outcomes are guaranteed.')
  lines.push('> Please verify all generated content for accuracy before submitting.')
  lines.push('')
  lines.push(`_Generated: ${new Date().toISOString()}_`)

  return lines.join('\n')
}

function appendScoreBlockersPlain(lines: string[], result: AnalysisResult): void {
  const blockers = result.scoreBlockers ?? []
  if (blockers.length === 0) return
  lines.push('WHAT IS LIMITING YOUR SCORE')
  lines.push('-'.repeat(40))
  for (const b of blockers) {
    const label = BLOCKER_DIM_LABELS[b.dimension] ?? b.dimension
    lines.push(`${label}:`)
    for (const r of b.reasons) lines.push(`  • ${r}`)
    lines.push('')
  }
}

function appendJdIntelligencePlain(lines: string[], result: AnalysisResult): void {
  if (!jdHasExportableContent(result)) return
  const j = result.jdIntelligence!
  lines.push('JOB DESCRIPTION INTELLIGENCE')
  lines.push('-'.repeat(40))
  if (j.coreResponsibilities.length) {
    lines.push('Core responsibilities:')
    j.coreResponsibilities.forEach(x => lines.push(`  • ${x}`))
    lines.push('')
  }
  if (j.requiredSkills.length) {
    lines.push(`Required skills: ${j.requiredSkills.join(', ')}`)
    lines.push('')
  }
  if (j.preferredSkills.length) {
    lines.push(`Preferred skills: ${j.preferredSkills.join(', ')}`)
    lines.push('')
  }
  if (j.tools.length) {
    lines.push(`Tools & technologies: ${j.tools.join(', ')}`)
    lines.push('')
  }
  if (j.softSkills.length) {
    lines.push(`Soft skills: ${j.softSkills.join(', ')}`)
    lines.push('')
  }
  if (j.senioritySignals?.trim()) {
    lines.push(`Seniority signals: ${j.senioritySignals}`)
    lines.push('')
  }
  if (j.implicitExpectations.length) {
    lines.push('Implicit expectations:')
    j.implicitExpectations.forEach(x => lines.push(`  • ${x}`))
    lines.push('')
  }
  if (j.keywordImportance.length) {
    lines.push('Keyword emphasis (JD):')
    j.keywordImportance.forEach(k => lines.push(`  • ${k.term} (${k.level})`))
    lines.push('')
  }
  if (j.repeatedKeywords.length) {
    lines.push(`Repeated / stressed keywords: ${j.repeatedKeywords.join(', ')}`)
    lines.push('')
  }
}

function appendResumeDiagnosticPlain(lines: string[], result: AnalysisResult): void {
  if (!diagnosticHasExportableContent(result)) return
  const d = result.resumeDiagnostic!
  lines.push('RESUME DIAGNOSTIC')
  lines.push('-'.repeat(40))
  if (d.strengths.length) {
    lines.push('Strengths:')
    d.strengths.forEach(x => lines.push(`  • ${x}`))
    lines.push('')
  }
  if (d.gaps.length) {
    lines.push('Gaps:')
    d.gaps.forEach(x => lines.push(`  • ${x}`))
    lines.push('')
  }
  if (d.underutilizedExperience.length) {
    lines.push('Underutilised experience:')
    d.underutilizedExperience.forEach(x => lines.push(`  • ${x}`))
    lines.push('')
  }
  if (d.redFlags.length) {
    lines.push('Red flags:')
    d.redFlags.forEach(rf => lines.push(`  • [${rf.type}] ${rf.detail}`))
    lines.push('')
  }
}

function appendKeywordPlacementPlain(lines: string[], result: AnalysisResult): void {
  const rows = result.keywordPlacement ?? []
  if (rows.length === 0) return
  lines.push('WHERE TO ADD KEYWORDS')
  lines.push('-'.repeat(40))
  for (const row of rows) {
    lines.push(`Keyword: ${row.keyword}`)
    lines.push(
      `  Suggested sections: ${row.suggestedSections.length ? row.suggestedSections.join(', ') : '—'}`
    )
    lines.push(`  Note: ${row.note || '—'}`)
    lines.push('')
  }
}

function appendScoreBlockersMarkdown(lines: string[], result: AnalysisResult): void {
  const blockers = result.scoreBlockers ?? []
  if (blockers.length === 0) return
  lines.push('## What is limiting your score')
  lines.push('')
  for (const b of blockers) {
    const label = BLOCKER_DIM_LABELS[b.dimension] ?? b.dimension
    lines.push(`### ${label}`)
    lines.push('')
    b.reasons.forEach(r => lines.push(`- ${r}`))
    lines.push('')
  }
}

function appendJdIntelligenceMarkdown(lines: string[], result: AnalysisResult): void {
  if (!jdHasExportableContent(result)) return
  const j = result.jdIntelligence!
  lines.push('## Job description intelligence')
  lines.push('')
  if (j.coreResponsibilities.length) {
    lines.push('### Core responsibilities')
    lines.push('')
    j.coreResponsibilities.forEach(x => lines.push(`- ${x}`))
    lines.push('')
  }
  if (j.requiredSkills.length) {
    lines.push('### Required skills')
    lines.push('')
    lines.push(j.requiredSkills.map(s => `- \`${s}\``).join('\n'))
    lines.push('')
  }
  if (j.preferredSkills.length) {
    lines.push('### Preferred skills')
    lines.push('')
    lines.push(j.preferredSkills.map(s => `- \`${s}\``).join('\n'))
    lines.push('')
  }
  if (j.tools.length) {
    lines.push('### Tools & technologies')
    lines.push('')
    lines.push(j.tools.join(' · '))
    lines.push('')
  }
  if (j.softSkills.length) {
    lines.push('### Soft skills')
    lines.push('')
    lines.push(j.softSkills.join(' · '))
    lines.push('')
  }
  if (j.senioritySignals?.trim()) {
    lines.push('### Seniority signals')
    lines.push('')
    lines.push(j.senioritySignals)
    lines.push('')
  }
  if (j.implicitExpectations.length) {
    lines.push('### Implicit expectations')
    lines.push('')
    j.implicitExpectations.forEach(x => lines.push(`- ${x}`))
    lines.push('')
  }
  if (j.keywordImportance.length) {
    lines.push('### Keyword emphasis (JD)')
    lines.push('')
    lines.push('| Term | Level |')
    lines.push('|------|-------|')
    j.keywordImportance.forEach(k => lines.push(`| ${k.term} | ${k.level} |`))
    lines.push('')
  }
  if (j.repeatedKeywords.length) {
    lines.push('### Repeated / stressed keywords')
    lines.push('')
    lines.push(j.repeatedKeywords.map(k => `\`${k}\``).join(' '))
    lines.push('')
  }
}

function appendResumeDiagnosticMarkdown(lines: string[], result: AnalysisResult): void {
  if (!diagnosticHasExportableContent(result)) return
  const d = result.resumeDiagnostic!
  lines.push('## Resume diagnostic')
  lines.push('')
  if (d.strengths.length) {
    lines.push('### Strengths')
    lines.push('')
    d.strengths.forEach(x => lines.push(`- ${x}`))
    lines.push('')
  }
  if (d.gaps.length) {
    lines.push('### Gaps')
    lines.push('')
    d.gaps.forEach(x => lines.push(`- ${x}`))
    lines.push('')
  }
  if (d.underutilizedExperience.length) {
    lines.push('### Underutilised experience')
    lines.push('')
    d.underutilizedExperience.forEach(x => lines.push(`- ${x}`))
    lines.push('')
  }
  if (d.redFlags.length) {
    lines.push('### Red flags')
    lines.push('')
    d.redFlags.forEach(rf => lines.push(`- **${rf.type}:** ${rf.detail}`))
    lines.push('')
  }
}

function appendKeywordPlacementMarkdown(lines: string[], result: AnalysisResult): void {
  const rows = result.keywordPlacement ?? []
  if (rows.length === 0) return
  lines.push('## Where to add keywords')
  lines.push('')
  lines.push('| Keyword | Suggested sections | Note |')
  lines.push('|---------|-------------------|------|')
  for (const row of rows) {
    const secs = row.suggestedSections.length ? row.suggestedSections.join(', ') : '—'
    const note = (row.note || '—').replace(/\|/g, '\\|')
    const kw = row.keyword.replace(/\|/g, '\\|')
    lines.push(`| ${kw} | ${secs} | ${note} |`)
  }
  lines.push('')
}
