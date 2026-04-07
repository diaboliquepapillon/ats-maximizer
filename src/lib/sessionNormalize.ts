import type { AnalysisResult, AnalysisSession, ScoreBreakdown } from '@/types'
import { emptyJdIntelligence, emptyResumeDiagnostic } from '@/types'

/** Patch persisted sessions from older schema versions */
export function normalizeAnalysisResult(result: AnalysisResult): AnalysisResult {
  const sb = result.scoreBreakdown as unknown as ScoreBreakdown & { educationCerts?: number }
  if (sb.seniorityAlignment == null && sb.educationCerts != null) {
    result.scoreBreakdown = {
      keywordMatch: sb.keywordMatch,
      requiredSkills: sb.requiredSkills,
      toolPlatformMatch: sb.toolPlatformMatch,
      responsibilityAlignment: sb.responsibilityAlignment,
      formattingReadability: sb.formattingReadability,
      seniorityAlignment: sb.educationCerts,
      total: sb.total,
    }
  }
  result.overusedOrRedundantTerms ??= []
  result.optimizedFullResume ??= ''
  result.improvementSuggestions ??= []
  result.jdIntelligence ??= emptyJdIntelligence()
  result.resumeDiagnostic ??= emptyResumeDiagnostic()
  result.scoreBlockers ??= []
  result.keywordPlacement ??= []
  return result
}

export function normalizeSession(session: AnalysisSession): AnalysisSession {
  normalizeAnalysisResult(session.result)
  session.applicationStatus ??= 'evaluating'
  return session
}
