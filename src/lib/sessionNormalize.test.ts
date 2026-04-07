import { describe, expect, it } from 'vitest'
import { normalizeAnalysisResult, normalizeSession } from '@/lib/sessionNormalize'
import type { AnalysisResult, AnalysisSession } from '@/types'

describe('normalizeAnalysisResult', () => {
  it('fills strategist fields for legacy sessions missing them', () => {
    const legacy = {
      atsScore: 55,
      scoreBreakdown: {
        keywordMatch: 50,
        requiredSkills: 50,
        toolPlatformMatch: 50,
        responsibilityAlignment: 50,
        formattingReadability: 50,
        seniorityAlignment: 50,
        total: 50,
      },
      matchedKeywords: ['sql'],
      missingKeywords: ['kubernetes'],
      keywordCoverage: 40,
      formattingWarnings: [],
      sectionGapAnalysis: [],
      rewrittenBullets: [],
      optimizedSummary: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedSkills: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedFullResume: '',
      coverLetterVersions: [],
      interviewTalkingPoints: [],
      truthfulnessCheck: { overallStatus: 'clean', flags: [] },
      jobTitle: 'Engineer',
      companyName: 'Acme',
      topMissingSkills: [],
      alignmentLevel: 'moderate' as const,
      llmProvider: 'none',
      processingMs: 0,
    } as unknown as AnalysisResult

    normalizeAnalysisResult(legacy)

    expect(legacy.jdIntelligence).toBeDefined()
    expect(legacy.jdIntelligence.coreResponsibilities).toEqual([])
    expect(legacy.resumeDiagnostic.strengths).toEqual([])
    expect(legacy.scoreBlockers).toEqual([])
    expect(legacy.keywordPlacement).toEqual([])
    expect(legacy.overusedOrRedundantTerms).toEqual([])
    expect(legacy.improvementSuggestions).toEqual([])
  })

  it('maps educationCerts to seniorityAlignment when seniorityAlignment is absent', () => {
    const legacy = {
      atsScore: 60,
      scoreBreakdown: {
        keywordMatch: 1,
        requiredSkills: 2,
        toolPlatformMatch: 3,
        responsibilityAlignment: 4,
        formattingReadability: 5,
        educationCerts: 88,
        total: 10,
      },
      matchedKeywords: [],
      missingKeywords: [],
      keywordCoverage: 0,
      formattingWarnings: [],
      sectionGapAnalysis: [],
      rewrittenBullets: [],
      optimizedSummary: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedSkills: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedFullResume: '',
      coverLetterVersions: [],
      interviewTalkingPoints: [],
      truthfulnessCheck: { overallStatus: 'clean', flags: [] },
      jobTitle: 'X',
      companyName: 'Y',
      topMissingSkills: [],
      alignmentLevel: 'weak' as const,
      llmProvider: 'none',
      processingMs: 0,
    } as unknown as AnalysisResult

    normalizeAnalysisResult(legacy)

    expect(legacy.scoreBreakdown.seniorityAlignment).toBe(88)
    expect((legacy.scoreBreakdown as { educationCerts?: number }).educationCerts).toBeUndefined()
  })

  it('preserves populated strategist payloads', () => {
    const full: AnalysisResult = {
      atsScore: 80,
      scoreBreakdown: {
        keywordMatch: 80,
        requiredSkills: 80,
        toolPlatformMatch: 80,
        responsibilityAlignment: 80,
        formattingReadability: 80,
        seniorityAlignment: 80,
        total: 80,
      },
      matchedKeywords: [],
      missingKeywords: [],
      overusedOrRedundantTerms: [],
      keywordCoverage: 70,
      formattingWarnings: [],
      sectionGapAnalysis: [],
      rewrittenBullets: [],
      optimizedSummary: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedSkills: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
      optimizedFullResume: '',
      improvementSuggestions: ['a'],
      jdIntelligence: {
        coreResponsibilities: ['Ship features'],
        requiredSkills: ['TypeScript'],
        preferredSkills: [],
        tools: [],
        softSkills: [],
        senioritySignals: 'Senior',
        implicitExpectations: [],
        keywordImportance: [{ term: 'react', level: 'high' }],
        repeatedKeywords: ['api'],
      },
      resumeDiagnostic: {
        strengths: ['Clear impact'],
        gaps: [],
        underutilizedExperience: [],
        redFlags: [],
      },
      scoreBlockers: [{ dimension: 'keywordMatch', reasons: ['Thin skills block'] }],
      keywordPlacement: [
        { keyword: 'graphql', suggestedSections: ['skills', 'experience'], note: 'If you used it' },
      ],
      coverLetterVersions: [],
      interviewTalkingPoints: [],
      truthfulnessCheck: { overallStatus: 'clean', flags: [] },
      jobTitle: 'Dev',
      companyName: 'Co',
      topMissingSkills: [],
      alignmentLevel: 'strong',
      llmProvider: 'openai',
      processingMs: 100,
    }

    normalizeAnalysisResult(full)

    expect(full.jdIntelligence.coreResponsibilities).toEqual(['Ship features'])
    expect(full.scoreBlockers).toHaveLength(1)
    expect(full.keywordPlacement[0].keyword).toBe('graphql')
  })
})

describe('normalizeSession', () => {
  it('normalizes nested result', () => {
    const session = {
      id: 's1',
      createdAt: new Date().toISOString(),
      role: 'generic',
      tone: 'corporate',
      input: { jobDescription: '', resume: '' },
      result: {
        atsScore: 1,
        scoreBreakdown: {
          keywordMatch: 1,
          requiredSkills: 1,
          toolPlatformMatch: 1,
          responsibilityAlignment: 1,
          formattingReadability: 1,
          seniorityAlignment: 1,
          total: 1,
        },
        matchedKeywords: [],
        missingKeywords: [],
        keywordCoverage: 0,
        formattingWarnings: [],
        sectionGapAnalysis: [],
        rewrittenBullets: [],
        optimizedSummary: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
        optimizedSkills: { original: '', optimized: '', keywordsAdded: [], explanation: '' },
        optimizedFullResume: '',
        coverLetterVersions: [],
        interviewTalkingPoints: [],
        truthfulnessCheck: { overallStatus: 'clean', flags: [] },
        jobTitle: '',
        companyName: '',
        topMissingSkills: [],
        alignmentLevel: 'poor',
        llmProvider: 'none',
        processingMs: 0,
      },
    } as unknown as AnalysisSession

    normalizeSession(session)
    expect(session.result.jdIntelligence).toBeDefined()
    expect(session.result.keywordPlacement).toEqual([])
    expect(session.applicationStatus).toBe('evaluating')
  })
})
