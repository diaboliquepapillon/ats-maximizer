// ============================================================
// ATS Maximizer AI — Core Type Definitions
// ============================================================

export type RoleType =
  | 'it-support'
  | 'data-analyst'
  | 'data-scientist'
  | 'software-engineer'
  | 'customer-support'
  | 'generic'

export type ToneType = 'corporate' | 'confident' | 'graduate' | 'technical'

/** Pipeline stage for saved evaluations (Career-Ops–style tracker) */
export type ApplicationStatus =
  | 'evaluating'
  | 'shortlisted'
  | 'applied'
  | 'rejected'
  | 'archived'

export type CoverLetterVariant = 'concise' | 'standard' | 'strong' | 'tailored'

// ---- Score breakdown (hybrid ATS model — ATS Elite weights) ----
export interface ScoreBreakdown {
  keywordMatch: number           // 35% weight — raw 0–100
  requiredSkills: number         // 20% — skills alignment
  toolPlatformMatch: number      // 15% — tools/platforms
  responsibilityAlignment: number // 10% — responsibilities match
  formattingReadability: number  // 10% — formatting/readability
  seniorityAlignment: number     // 10% — seniority vs role
  total: number                  // weighted composite 0–100
}

// ---- Formatting check ----
export interface FormattingWarning {
  type:
    | 'tables'
    | 'emojis'
    | 'columns'
    | 'header-footer'
    | 'missing-section'
    | 'date-inconsistency'
    | 'graphics'
    | 'keyword-stuffing'
    | 'no-contact'
    | 'excessive-length'
  severity: 'error' | 'warning' | 'info'
  message: string
  suggestion: string
}

// ---- Section gap analysis ----
export interface SectionGap {
  section: string                  // e.g. "Work Experience", "Skills", "Education"
  status: 'strong' | 'weak' | 'missing' | 'needs-improvement'
  presentItems: string[]
  missingItems: string[]
  suggestion: string
}

// ---- Bullet rewriting ----
export interface RewrittenBullet {
  original: string
  rewritten: string
  improvement: string            // why this is better for ATS
}

export interface RewrittenSection {
  sectionName: string            // e.g. "Software Engineer @ Acme Corp"
  bullets: RewrittenBullet[]
}

// ---- Optimized content blocks ----
export interface OptimizedContent {
  original: string
  optimized: string
  keywordsAdded: string[]
  explanation: string
}

// ---- Cover letter ----
export interface CoverLetterVersion {
  variant: CoverLetterVariant
  content: string
  wordCount: number
}

// ---- Truthfulness check ----
export interface TruthfulnessFlag {
  type: 'fabrication-risk' | 'weak-evidence' | 'missing-context' | 'ok'
  field: string
  message: string
}

export interface TruthfulnessCheck {
  overallStatus: 'clean' | 'review-needed' | 'warnings'
  flags: TruthfulnessFlag[]
}

/** Aligns with hybrid score breakdown keys (LLM narrates; code owns numbers). */
export type ScoreBlockerDimension =
  | 'keywordMatch'
  | 'requiredSkills'
  | 'toolPlatformMatch'
  | 'responsibilityAlignment'
  | 'formattingReadability'
  | 'seniorityAlignment'

export interface KeywordImportanceItem {
  term: string
  level: 'high' | 'medium' | 'low'
}

/** Phase 1 — structured job description intelligence */
export interface JdIntelligence {
  coreResponsibilities: string[]
  requiredSkills: string[]
  preferredSkills: string[]
  tools: string[]
  softSkills: string[]
  senioritySignals: string
  implicitExpectations: string[]
  keywordImportance: KeywordImportanceItem[]
  repeatedKeywords: string[]
}

export interface ResumeRedFlag {
  type: string
  detail: string
}

/** Phase 2 — resume diagnostic vs role */
export interface ResumeDiagnostic {
  strengths: string[]
  gaps: string[]
  underutilizedExperience: string[]
  redFlags: ResumeRedFlag[]
}

export interface ScoreBlocker {
  dimension: ScoreBlockerDimension
  reasons: string[]
}

export type KeywordPlacementSection = 'summary' | 'skills' | 'experience'

/** Phase 5 — where to weave missing terms naturally */
export interface KeywordPlacement {
  keyword: string
  suggestedSections: KeywordPlacementSection[]
  note: string
}

export const emptyJdIntelligence = (): JdIntelligence => ({
  coreResponsibilities: [],
  requiredSkills: [],
  preferredSkills: [],
  tools: [],
  softSkills: [],
  senioritySignals: '',
  implicitExpectations: [],
  keywordImportance: [],
  repeatedKeywords: [],
})

export const emptyResumeDiagnostic = (): ResumeDiagnostic => ({
  strengths: [],
  gaps: [],
  underutilizedExperience: [],
  redFlags: [],
})

// ---- Main analysis result ----
export interface AnalysisResult {
  atsScore: number
  scoreBreakdown: ScoreBreakdown
  matchedKeywords: string[]
  missingKeywords: string[]
  /** High-frequency JD terms or stuffed tokens */
  overusedOrRedundantTerms: string[]
  keywordCoverage: number          // percentage 0–100
  formattingWarnings: FormattingWarning[]
  sectionGapAnalysis: SectionGap[]
  rewrittenBullets: RewrittenSection[]
  optimizedSummary: OptimizedContent
  optimizedSkills: OptimizedContent
  /** Single assembled 1-page ATS-friendly resume (plain text) */
  optimizedFullResume: string
  improvementSuggestions: string[]
  /** Elite strategist — Phase 1 */
  jdIntelligence: JdIntelligence
  /** Elite strategist — Phase 2 */
  resumeDiagnostic: ResumeDiagnostic
  /** Per-dimension narrative for what caps alignment (Phase 3) */
  scoreBlockers: ScoreBlocker[]
  /** Where to add missing keywords (Phase 5) */
  keywordPlacement: KeywordPlacement[]
  coverLetterVersions: CoverLetterVersion[]
  interviewTalkingPoints: string[]
  truthfulnessCheck: TruthfulnessCheck
  jobTitle: string
  companyName: string
  topMissingSkills: string[]        // top 5 most impactful gaps
  alignmentLevel: 'strong' | 'moderate' | 'weak' | 'poor'
  llmProvider: string               // which provider was used
  processingMs: number
}

// ---- Session (persisted) ----
export interface AnalysisSession {
  id: string
  createdAt: string
  role: RoleType
  tone: ToneType
  /** Optional posting URL you paste for your own records (not scraped here) */
  jobUrl?: string
  applicationStatus?: ApplicationStatus
  input: {
    jobDescription: string
    resume: string
    notes?: string
    coverLetter?: string
  }
  result: AnalysisResult
}

// ---- Session list entry (for history page) ----
export interface SessionSummary {
  id: string
  createdAt: string
  jobTitle: string
  companyName: string
  role: RoleType
  atsScore: number
  alignmentLevel: AnalysisResult['alignmentLevel']
  jobUrl?: string
  applicationStatus?: ApplicationStatus
}

/** PATCH /api/sessions/[id] */
export interface SessionPatchRequest {
  applicationStatus?: ApplicationStatus
  jobUrl?: string | null
}

// ---- API request/response ----
export interface AnalyzeRequest {
  jobDescription: string
  resume: string
  /** Optional context (achievements, constraints) — never fabricated into facts */
  notes?: string
  coverLetter?: string
  /** Optional posting URL for tracker / your records only */
  jobUrl?: string
  role: RoleType
  tone: ToneType
}

export interface AnalyzeResponse {
  success: boolean
  sessionId?: string
  result?: AnalysisResult
  error?: string
  setupInstructions?: string
}

// ---- LLM Provider types ----
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMOptions {
  temperature?: number
  maxTokens?: number
  jsonMode?: boolean
}

export interface LLMProvider {
  name: string
  generate(messages: LLMMessage[], options?: LLMOptions): Promise<string>
  isAvailable(): boolean
}

// ---- Keyword extraction types ----
export interface ExtractedKeywords {
  hardSkills: string[]
  softSkills: string[]
  tools: string[]
  certifications: string[]
  responsibilities: string[]
  education: string[]
  allKeywords: string[]
}
