// ============================================================
// Seniority alignment (JD expected level vs. resume signals)
// Used for 10% weight in hybrid ATS score; LLM can override.
// ============================================================

const LEVEL_PATTERNS: { re: RegExp; score: number }[] = [
  { re: /\b(principal|distinguished|director of engineering|vp engineering|head of)\b/i, score: 5 },
  { re: /\b(staff\s+\w+|principal\s+\w+|fellow)\b/i, score: 5 },
  { re: /\b(senior|sr\.|lead\s+\w+|tech lead|engineering lead)\b/i, score: 4 },
  { re: /\b(mid-?level|intermediate|engineer\s+ii\b|analyst\s+ii\b|2\+\s*years|3\+\s*years|4\+\s*years)\b/i, score: 3 },
  { re: /\b(junior|jr\.|entry[\s-]level|graduate|intern|associate\s+\w+)\b/i, score: 2 },
]

/** Highest seniority level implied by text (2–5), default 3 if unclear */
export function inferSeniorityLevel(text: string): number {
  let max = 3
  for (const { re, score } of LEVEL_PATTERNS) {
    if (re.test(text)) max = Math.max(max, score)
  }
  return max
}

/**
 * Map level gap to 0–100: exact match ~100, one step off ~75, two+ steps lower.
 */
export function estimateSeniorityAlignment(jobDescription: string, resume: string): number {
  const jd = inferSeniorityLevel(jobDescription)
  const cv = inferSeniorityLevel(resume)
  const diff = jd - cv
  if (diff <= 0) return 100
  if (diff === 1) return 78
  if (diff === 2) return 55
  return Math.max(35, 40 - diff * 5)
}
