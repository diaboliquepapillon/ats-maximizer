import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { checkAnalyzeRateLimit, clientIdentifier } from '@/lib/rate-limit'
import type {
  AnalyzeRequest,
  AnalysisResult,
  AnalysisSession,
  RewrittenSection,
  CoverLetterVersion,
  SectionGap,
  TruthfulnessFlag,
  TruthfulnessCheck,
} from '@/types'
import { getProvider, NoProviderError } from '@/lib/providers'
import { calculateHybridScore, determineAlignmentLevel } from '@/lib/scoring'
import { checkFormatting } from '@/lib/scoring/formatting'
import { detectGenericPhrases } from '@/lib/scoring/keywords'
import {
  buildAnalysisPrompt,
  buildBulletRewritePrompt,
  buildCoverLetterPrompt,
  buildFullResumePrompt,
  buildInterviewPrompt,
} from '@/lib/prompts'
import { saveSession } from '@/lib/session-store'
import { MAX_JOB_URL_CHARS } from '@/lib/session-constants'
import {
  parseJdIntelligence,
  parseResumeDiagnostic,
  parseScoreBlockers,
  parseKeywordPlacement,
  buildStrategistAssemblyContext,
} from '@/lib/strategist-parse'
import type { JdIntelligence, ResumeDiagnostic, ScoreBlocker, KeywordPlacement } from '@/types'
import { emptyJdIntelligence, emptyResumeDiagnostic } from '@/types'

function safeParseJSON<T = unknown>(text: string, fallback: T): T {
  try {
    // Strip markdown code fences if present
    const cleaned = text
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/, '')
      .trim()
    return JSON.parse(cleaned) as T
  } catch {
    return fallback
  }
}

/** Vercel / long-running analysis (adjust per plan). */
export const maxDuration = 300

const MAX_INPUT_CHARS = 400_000

export async function POST(request: NextRequest) {
  const startMs = Date.now()
  const errorRef = uuidv4().slice(0, 8)

  const rate = await checkAnalyzeRateLimit(clientIdentifier(request))
  if (!rate.allowed) {
    const retrySec = Math.max(1, Math.ceil((rate.reset - Date.now()) / 1000))
    return NextResponse.json(
      {
        success: false,
        error: 'Too many analyses in a short period. Please try again later.',
        errorRef,
        retryAfterMs: rate.reset - Date.now(),
      },
      {
        status: 429,
        headers: { 'Retry-After': String(retrySec) },
      }
    )
  }

  let body: AnalyzeRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body', errorRef },
      { status: 400 }
    )
  }

  const { jobDescription, resume, notes, coverLetter, role, tone } = body
  const jobUrlRaw = typeof body.jobUrl === 'string' ? body.jobUrl.trim() : ''
  if (jobUrlRaw.length > MAX_JOB_URL_CHARS) {
    return NextResponse.json(
      {
        success: false,
        error: `jobUrl is too long (max ${MAX_JOB_URL_CHARS} characters).`,
        errorRef,
      },
      { status: 400 }
    )
  }
  const jobUrl = jobUrlRaw || undefined

  const inputChars =
    (jobDescription?.length ?? 0) +
    (resume?.length ?? 0) +
    (notes?.length ?? 0) +
    (coverLetter?.length ?? 0)
  if (inputChars > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        success: false,
        error: `Request too large. Reduce total pasted text (limit ${MAX_INPUT_CHARS} characters).`,
        errorRef,
      },
      { status: 413 }
    )
  }

  if (!jobDescription?.trim() || !resume?.trim()) {
    return NextResponse.json(
      { success: false, error: 'jobDescription and resume are required', errorRef },
      { status: 400 }
    )
  }

  // ---- Step 1: Run local scoring (always works, no LLM needed) ----
  const resumeLower = resume.toLowerCase()
  const scoring = calculateHybridScore({ jobDescription, resume, resumeLower })
  const { warnings: formattingWarnings } = checkFormatting(resume, { resumeLower })

  let provider
  let llmAvailable = false

  try {
    provider = getProvider()
    llmAvailable = true
  } catch (err) {
    if (err instanceof NoProviderError) {
      llmAvailable = false
    }
  }

  // ---- Default values (used if LLM fails or is unavailable) ----
  let jobTitle = 'Unknown Role'
  let companyName = 'Unknown Company'
  let responsibilityScore = 50
  let llmSeniorityScore: number | undefined
  let improvementSuggestions: string[] = []
  let sectionGapAnalysis: SectionGap[] = []
  let truthfulnessCheck: TruthfulnessCheck = { overallStatus: 'clean', flags: [] }
  let rewrittenBullets: RewrittenSection[] = []
  let optimizedSummary = {
    original: '',
    optimized: '',
    keywordsAdded: [] as string[],
    explanation: 'LLM provider not configured — configure a provider to enable AI rewrites.',
  }
  let optimizedSkills = {
    original: '',
    optimized: '',
    keywordsAdded: [] as string[],
    explanation: 'LLM provider not configured — configure a provider to enable AI optimisation.',
  }
  let coverLetterVersions: CoverLetterVersion[] = []
  let interviewTalkingPoints: string[] = []
  let optimizedFullResume = ''
  let jdIntelligence: JdIntelligence = emptyJdIntelligence()
  let resumeDiagnostic: ResumeDiagnostic = emptyResumeDiagnostic()
  let scoreBlockers: ScoreBlocker[] = []
  let keywordPlacement: KeywordPlacement[] = []

  if (llmAvailable && provider) {
    // ---- Step 2: Analysis prompt (job title, gaps, responsibility score) ----
    try {
      const analysisPrompt = buildAnalysisPrompt(
        jobDescription,
        resume,
        role,
        tone,
        scoring.jdKeywords,
        notes
      )
      const analysisRaw = await provider.generate(
        [
          { role: 'system', content: 'You are an expert ATS analyst. Return only valid JSON.' },
          { role: 'user', content: analysisPrompt },
        ],
        { temperature: 0.2, maxTokens: 4096 }
      )

      const analysisData = safeParseJSON<Record<string, unknown> | null>(analysisRaw, null)
      if (analysisData) {
        jobTitle = (analysisData.jobTitle as string) || jobTitle
        companyName = (analysisData.companyName as string) || companyName
        responsibilityScore =
          (analysisData.responsibilityAlignmentScore as number) ?? responsibilityScore
        if (typeof analysisData.seniorityAlignmentScore === 'number') {
          llmSeniorityScore = analysisData.seniorityAlignmentScore
        }
        improvementSuggestions = Array.isArray(analysisData.improvementSuggestions)
          ? (analysisData.improvementSuggestions as string[]).slice(0, 8)
          : []
        sectionGapAnalysis = (analysisData.sectionGapAnalysis as SectionGap[]) || []

        jdIntelligence = parseJdIntelligence(analysisData.jdIntelligence)
        resumeDiagnostic = parseResumeDiagnostic(analysisData.resumeDiagnostic)
        scoreBlockers = parseScoreBlockers(analysisData.scoreBlockers)
        keywordPlacement = parseKeywordPlacement(analysisData.keywordPlacement)

        // Process truthfulness flags
        const flags: TruthfulnessFlag[] = (analysisData.truthfulnessFlags ?? []) as TruthfulnessFlag[]
        const hasWarnings = flags.some(f => f.type !== 'ok')
        truthfulnessCheck = {
          overallStatus: hasWarnings ? 'review-needed' : 'clean',
          flags,
        }
      }
    } catch (err) {
      console.error('Analysis prompt failed:', err)
    }

    // ---- Step 3: Bullet rewrite prompt ----
    try {
      const rewritePrompt = buildBulletRewritePrompt(
        resume,
        jobDescription,
        role,
        tone,
        scoring.missingKeywords,
        notes
      )
      const rewriteRaw = await provider.generate(
        [
          { role: 'system', content: 'You are an expert resume writer. Return only valid JSON. Never fabricate experience.' },
          { role: 'user', content: rewritePrompt },
        ],
        { temperature: 0.3, maxTokens: 3000 }
      )

      const rewriteData = safeParseJSON<Record<string, unknown> | null>(rewriteRaw, null)
      if (rewriteData) {
        rewrittenBullets = (rewriteData.rewrittenSections as RewrittenSection[]) || []
        if (rewriteData.optimizedSummary) {
          optimizedSummary = rewriteData.optimizedSummary as typeof optimizedSummary
        }
        if (rewriteData.optimizedSkills) {
          optimizedSkills = rewriteData.optimizedSkills as typeof optimizedSkills
        }
      }
    } catch (err) {
      console.error('Bullet rewrite prompt failed:', err)
    }

    const strategistAssemblyContext = buildStrategistAssemblyContext(jdIntelligence, resumeDiagnostic)

    // ---- Step 3b: Full 1-page resume assembly ----
    try {
      const fullPrompt = buildFullResumePrompt(
        jobDescription,
        resume,
        role,
        tone,
        optimizedSummary.optimized,
        optimizedSkills.optimized,
        rewrittenBullets,
        notes,
        strategistAssemblyContext
      )
      const fullRaw = await provider.generate(
        [
          {
            role: 'system',
            content:
              'You assemble ATS-friendly plain-text resumes. Return only valid JSON. Never fabricate experience.',
          },
          { role: 'user', content: fullPrompt },
        ],
        { temperature: 0.25, maxTokens: 3500 }
      )
      const fullData = safeParseJSON<{ fullResume?: string } | null>(fullRaw, null)
      if (fullData?.fullResume?.trim()) {
        optimizedFullResume = fullData.fullResume.trim()
      }
    } catch (err) {
      console.error('Full resume prompt failed:', err)
    }

    // ---- Step 4: Cover letter prompt ----
    try {
      const clPrompt = buildCoverLetterPrompt(
        jobDescription,
        resume,
        role,
        tone,
        notes,
        strategistAssemblyContext
      )
      const clRaw = await provider.generate(
        [
          { role: 'system', content: 'You are an expert cover letter writer. Return only valid JSON. Never fabricate experience.' },
          { role: 'user', content: clPrompt },
        ],
        { temperature: 0.4, maxTokens: 3000 }
      )

      const clData = safeParseJSON<{
        coverLetters?: CoverLetterVersion[]
        coverLetter?: { content?: string; wordCount?: number }
      } | null>(clRaw, null)
      if (clData?.coverLetter?.content) {
        const w =
          typeof clData.coverLetter.wordCount === 'number'
            ? clData.coverLetter.wordCount
            : clData.coverLetter.content.split(/\s+/).filter(Boolean).length
        coverLetterVersions = [
          { variant: 'tailored', content: clData.coverLetter.content.trim(), wordCount: w },
        ]
      } else if (clData?.coverLetters?.length) {
        coverLetterVersions = clData.coverLetters as CoverLetterVersion[]
      }
    } catch (err) {
      console.error('Cover letter prompt failed:', err)
    }

    // ---- Step 5: Interview talking points ----
    try {
      const interviewPrompt = buildInterviewPrompt(jobDescription, resume, role)
      const interviewRaw = await provider.generate(
        [
          { role: 'system', content: 'You are an expert interview coach. Return only valid JSON.' },
          { role: 'user', content: interviewPrompt },
        ],
        { temperature: 0.4, maxTokens: 2000 }
      )

      const interviewData = safeParseJSON<{ talkingPoints?: string[] } | null>(interviewRaw, null)
      if (interviewData?.talkingPoints) {
        interviewTalkingPoints = interviewData.talkingPoints as string[]
      }
    } catch (err) {
      console.error('Interview prompt failed:', err)
    }
  }

  // ---- Step 6: Recalculate final score with LLM responsibility score ----
  const finalScoring = calculateHybridScore({
    jobDescription,
    resume,
    llmResponsibilityScore: responsibilityScore,
    llmSeniorityScore,
  })

  const genericHits = detectGenericPhrases(resume)
  const overusedOrRedundantTerms = Array.from(
    new Set([...finalScoring.stuffedKeywords, ...genericHits])
  ).slice(0, 25)

  // Add stuffing warnings to formatting warnings if detected
  if (finalScoring.stuffedKeywords.length > 0) {
    formattingWarnings.push({
      type: 'keyword-stuffing',
      severity: 'warning',
      message: `Potential keyword stuffing detected: ${finalScoring.stuffedKeywords.slice(0, 5).join(', ')}`,
      suggestion:
        'Use keywords naturally, once or twice per relevant section. Over-repetition can trigger spam filters in modern ATS systems.',
    })
  }

  // ---- Step 7: Assemble final result ----
  const result: AnalysisResult = {
    atsScore: finalScoring.breakdown.total,
    scoreBreakdown: finalScoring.breakdown,
    matchedKeywords: finalScoring.matchedKeywords,
    missingKeywords: finalScoring.missingKeywords,
    overusedOrRedundantTerms,
    keywordCoverage: finalScoring.keywordCoverage,
    formattingWarnings,
    sectionGapAnalysis,
    rewrittenBullets,
    optimizedSummary,
    optimizedSkills,
    optimizedFullResume,
    improvementSuggestions,
    jdIntelligence,
    resumeDiagnostic,
    scoreBlockers,
    keywordPlacement,
    coverLetterVersions,
    interviewTalkingPoints,
    truthfulnessCheck,
    jobTitle,
    companyName,
    topMissingSkills: finalScoring.missingKeywords.slice(0, 5),
    alignmentLevel: determineAlignmentLevel(finalScoring.breakdown.total),
    llmProvider: llmAvailable && provider ? provider.name : 'none',
    processingMs: Date.now() - startMs,
  }

  // ---- Step 8: Persist session ----
  const sessionId = uuidv4()
  const session: AnalysisSession = {
    id: sessionId,
    createdAt: new Date().toISOString(),
    role,
    tone,
    jobUrl,
    applicationStatus: 'evaluating',
    input: { jobDescription, resume, notes, coverLetter },
    result,
  }

  try {
    await saveSession(session)
  } catch (err) {
    console.error('Session save failed:', err, { errorRef })
    // Non-fatal — still return results
  }

  return NextResponse.json({
    success: true,
    sessionId,
    result,
    setupInstructions: !llmAvailable
      ? 'No LLM provider configured. Copy .env.example to .env.local and add an API key to enable AI-powered rewrites. Scoring is still available.'
      : undefined,
  })
}
