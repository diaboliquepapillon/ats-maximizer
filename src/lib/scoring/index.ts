// ============================================================
// Hybrid ATS Score Calculator (ATS Elite)
// 35% keyword | 20% skills | 15% tools | 10% responsibilities | 10% format | 10% seniority
// ============================================================
import type { ScoreBreakdown, ExtractedKeywords, AnalysisResult } from '@/types'
import {
  extractKeywordsFromJD,
  keywordMatchesResume,
  detectKeywordStuffingLower,
} from './keywords'
import { checkFormatting } from './formatting'
import { estimateSeniorityAlignment } from './seniority'

export interface ScoringInput {
  jobDescription: string
  resume: string
  /** When callers already lowercased the resume (e.g. analyze route), avoids duplicate scans */
  resumeLower?: string
  llmResponsibilityScore?: number
  llmSeniorityScore?: number
}

export interface ScoringOutput {
  breakdown: ScoreBreakdown
  matchedKeywords: string[]
  missingKeywords: string[]
  keywordCoverage: number
  jdKeywords: ExtractedKeywords
  formattingScore: number
  stuffedKeywords: string[]
}

/** Weights must sum to 1.0 */
const WEIGHTS = {
  keywordMatch: 0.35,
  requiredSkills: 0.20,
  toolPlatformMatch: 0.15,
  responsibilityAlignment: 0.10,
  formattingReadability: 0.10,
  seniorityAlignment: 0.10,
}

export function calculateHybridScore(input: ScoringInput): ScoringOutput {
  const jdKeywords = extractKeywordsFromJD(input.jobDescription)
  const resumeLower = input.resumeLower ?? input.resume.toLowerCase()
  const stuffedKeywords = detectKeywordStuffingLower(resumeLower)

  // ---- 1. Keyword Match Score (35%) ----
  const allJdKws = jdKeywords.allKeywords
  const matched: string[] = []
  const missing: string[] = []

  for (const kw of allJdKws) {
    if (keywordMatchesResume(kw, resumeLower)) {
      matched.push(kw)
    } else {
      missing.push(kw)
    }
  }

  const rawKeywordScore =
    allJdKws.length > 0 ? Math.round((matched.length / allJdKws.length) * 100) : 50

  // Penalize keyword stuffing
  const stuffingPenalty = Math.min(stuffedKeywords.length * 3, 20)
  const keywordScore = Math.max(0, rawKeywordScore - stuffingPenalty)

  // ---- 2. Required Skills Match (20%) ----
  const skillsToCheck = [...jdKeywords.hardSkills, ...jdKeywords.softSkills]
  const matchedSkills = skillsToCheck.filter(s => keywordMatchesResume(s, resumeLower))
  const requiredSkillsScore =
    skillsToCheck.length > 0
      ? Math.round((matchedSkills.length / skillsToCheck.length) * 100)
      : 50

  // ---- 3. Tool/Platform Match (15%) ----
  const matchedTools = jdKeywords.tools.filter(t => keywordMatchesResume(t, resumeLower))
  const toolScore =
    jdKeywords.tools.length > 0
      ? Math.round((matchedTools.length / jdKeywords.tools.length) * 100)
      : 60

  // ---- 4. Seniority alignment (10%) ----
  let seniorityScore: number
  if (input.llmSeniorityScore !== undefined) {
    seniorityScore = Math.min(100, Math.max(0, input.llmSeniorityScore))
  } else {
    seniorityScore = estimateSeniorityAlignment(input.jobDescription, input.resume)
  }

  // ---- 5. Formatting (10%) ----
  const { score: formattingScore } = checkFormatting(input.resume, { resumeLower })

  // ---- 6. Responsibility alignment (10%) ----
  // Use LLM score if provided, otherwise estimate from responsibility keywords in resume
  let responsibilityScore: number
  if (input.llmResponsibilityScore !== undefined) {
    responsibilityScore = input.llmResponsibilityScore
  } else {
    const matchedResps = jdKeywords.responsibilities.filter(r => {
      // Check if any word from the responsibility phrase is in the resume
      const words = r.toLowerCase().split(/\s+/).filter(w => w.length > 4)
      const matchCount = words.filter(w => resumeLower.includes(w)).length
      return matchCount >= Math.ceil(words.length * 0.4)
    })
    responsibilityScore =
      jdKeywords.responsibilities.length > 0
        ? Math.round((matchedResps.length / jdKeywords.responsibilities.length) * 100)
        : 50
  }

  // ---- Weighted total ----
  const total = Math.round(
    keywordScore * WEIGHTS.keywordMatch +
    requiredSkillsScore * WEIGHTS.requiredSkills +
    toolScore * WEIGHTS.toolPlatformMatch +
    responsibilityScore * WEIGHTS.responsibilityAlignment +
    formattingScore * WEIGHTS.formattingReadability +
    seniorityScore * WEIGHTS.seniorityAlignment
  )

  const breakdown: ScoreBreakdown = {
    keywordMatch: keywordScore,
    requiredSkills: requiredSkillsScore,
    toolPlatformMatch: toolScore,
    responsibilityAlignment: responsibilityScore,
    formattingReadability: formattingScore,
    seniorityAlignment: seniorityScore,
    total: Math.min(100, Math.max(0, total)),
  }

  return {
    breakdown,
    matchedKeywords: matched,
    missingKeywords: missing,
    keywordCoverage: allJdKws.length > 0
      ? Math.round((matched.length / allJdKws.length) * 100)
      : 0,
    jdKeywords,
    formattingScore,
    stuffedKeywords,
  }
}

export function determineAlignmentLevel(
  score: number
): AnalysisResult['alignmentLevel'] {
  if (score >= 75) return 'strong'
  if (score >= 55) return 'moderate'
  if (score >= 35) return 'weak'
  return 'poor'
}

export * from './keywords'
export * from './formatting'
export * from './seniority'
