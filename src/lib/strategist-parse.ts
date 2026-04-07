import type {
  JdIntelligence,
  KeywordImportanceItem,
  ResumeDiagnostic,
  ScoreBlocker,
  ScoreBlockerDimension,
  KeywordPlacement,
  KeywordPlacementSection,
} from '@/types'
import { emptyJdIntelligence, emptyResumeDiagnostic } from '@/types'

const DIMENSIONS: ScoreBlockerDimension[] = [
  'keywordMatch',
  'requiredSkills',
  'toolPlatformMatch',
  'responsibilityAlignment',
  'formattingReadability',
  'seniorityAlignment',
]

const PLACEMENT_SECTIONS: KeywordPlacementSection[] = ['summary', 'skills', 'experience']

function isScoreBlockerDimension(s: string): s is ScoreBlockerDimension {
  return (DIMENSIONS as string[]).includes(s)
}

function isPlacementSection(s: string): s is KeywordPlacementSection {
  return (PLACEMENT_SECTIONS as string[]).includes(s)
}

export function parseJdIntelligence(raw: unknown): JdIntelligence {
  const e = emptyJdIntelligence()
  if (!raw || typeof raw !== 'object') return e
  const o = raw as Record<string, unknown>
  const strArr = (v: unknown, max: number): string[] =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === 'string').map(s => s.trim()).filter(Boolean).slice(0, max)
      : []
  const seniority =
    typeof o.senioritySignals === 'string' ? o.senioritySignals.trim().slice(0, 500) : e.senioritySignals
  let keywordImportance = e.keywordImportance
  if (Array.isArray(o.keywordImportance)) {
    keywordImportance = o.keywordImportance
      .filter((x): x is Record<string, unknown> => x != null && typeof x === 'object')
      .map((x): KeywordImportanceItem => {
        const lv = x.level
        const level: KeywordImportanceItem['level'] =
          lv === 'high' || lv === 'medium' || lv === 'low' ? lv : 'medium'
        return {
          term: typeof x.term === 'string' ? x.term.trim() : '',
          level,
        }
      })
      .filter(x => x.term.length > 0)
      .slice(0, 25)
  }
  return {
    coreResponsibilities: strArr(o.coreResponsibilities, 20),
    requiredSkills: strArr(o.requiredSkills, 30),
    preferredSkills: strArr(o.preferredSkills, 25),
    tools: strArr(o.tools, 25),
    softSkills: strArr(o.softSkills, 20),
    senioritySignals: seniority,
    implicitExpectations: strArr(o.implicitExpectations, 15),
    keywordImportance,
    repeatedKeywords: strArr(o.repeatedKeywords, 20),
  }
}

export function parseResumeDiagnostic(raw: unknown): ResumeDiagnostic {
  const e = emptyResumeDiagnostic()
  if (!raw || typeof raw !== 'object') return e
  const o = raw as Record<string, unknown>
  const strArr = (v: unknown, max: number): string[] =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === 'string').map(s => s.trim()).filter(Boolean).slice(0, max)
      : []
  let redFlags = e.redFlags
  if (Array.isArray(o.redFlags)) {
    redFlags = o.redFlags
      .filter((x): x is Record<string, unknown> => x != null && typeof x === 'object')
      .map(x => ({
        type: typeof x.type === 'string' ? x.type.trim() : 'other',
        detail: typeof x.detail === 'string' ? x.detail.trim() : '',
      }))
      .filter(x => x.detail.length > 0)
      .slice(0, 15)
  }
  return {
    strengths: strArr(o.strengths, 12),
    gaps: strArr(o.gaps, 12),
    underutilizedExperience: strArr(o.underutilizedExperience, 10),
    redFlags,
  }
}

export function parseScoreBlockers(raw: unknown): ScoreBlocker[] {
  if (!Array.isArray(raw)) return []
  const out: ScoreBlocker[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const dim = typeof o.dimension === 'string' ? o.dimension : ''
    if (!isScoreBlockerDimension(dim)) continue
    const reasons = Array.isArray(o.reasons)
      ? o.reasons.filter((x): x is string => typeof x === 'string').map(s => s.trim()).filter(Boolean).slice(0, 5)
      : []
    if (reasons.length > 0) out.push({ dimension: dim, reasons })
  }
  return out.slice(0, 8)
}

export function parseKeywordPlacement(raw: unknown): KeywordPlacement[] {
  if (!Array.isArray(raw)) return []
  const out: KeywordPlacement[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const keyword = typeof o.keyword === 'string' ? o.keyword.trim() : ''
    if (!keyword) continue
    const suggestedSections = Array.isArray(o.suggestedSections)
      ? o.suggestedSections
          .filter((x): x is string => typeof x === 'string')
          .filter(isPlacementSection)
          .slice(0, 3)
      : []
    const note = typeof o.note === 'string' ? o.note.trim().slice(0, 300) : ''
    out.push({ keyword, suggestedSections, note })
  }
  return out.slice(0, 15)
}

/** Compact JSON for downstream resume/cover prompts (size-capped). */
export function buildStrategistAssemblyContext(
  jd: JdIntelligence,
  diagnostic: ResumeDiagnostic
): string {
  const payload = {
    jdIntelligence: {
      coreResponsibilities: jd.coreResponsibilities.slice(0, 12),
      requiredSkills: jd.requiredSkills.slice(0, 20),
      preferredSkills: jd.preferredSkills.slice(0, 15),
      tools: jd.tools.slice(0, 15),
      softSkills: jd.softSkills.slice(0, 10),
      senioritySignals: jd.senioritySignals,
      implicitExpectations: jd.implicitExpectations.slice(0, 8),
      repeatedKeywords: jd.repeatedKeywords.slice(0, 12),
    },
    resumeDiagnostic: {
      strengths: diagnostic.strengths.slice(0, 8),
      gaps: diagnostic.gaps.slice(0, 8),
      underutilizedExperience: diagnostic.underutilizedExperience.slice(0, 6),
      redFlags: diagnostic.redFlags.slice(0, 8),
    },
  }
  return JSON.stringify(payload, null, 2).slice(0, 8000)
}
