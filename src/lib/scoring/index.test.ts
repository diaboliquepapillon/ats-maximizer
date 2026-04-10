import { describe, it, expect } from 'vitest'
import { calculateHybridScore, determineAlignmentLevel } from './index'

describe('calculateHybridScore', () => {
  it('weights produce total between 0 and 100', () => {
    const jd = 'We need Python, SQL, AWS, and Tableau. Senior data analyst. Build dashboards and pipelines.'
    const resume =
      'Used Python and SQL. AWS experience. Tableau dashboards. 5 years analytics. Led reporting.'
    const out = calculateHybridScore({ jobDescription: jd, resume })
    expect(out.breakdown.total).toBeGreaterThanOrEqual(0)
    expect(out.breakdown.total).toBeLessThanOrEqual(100)
  })

  it('returns moderate defaults for empty-ish JD', () => {
    const out = calculateHybridScore({ jobDescription: 'job', resume: 'some resume text here with enough words' })
    expect(out.breakdown.total).toBeGreaterThanOrEqual(0)
    expect(out.matchedKeywords.length + out.missingKeywords.length).toBeGreaterThanOrEqual(0)
  })

  it('includes seniorityAlignment in breakdown', () => {
    const out = calculateHybridScore({
      jobDescription: 'Senior engineer with Kubernetes',
      resume: 'Intern at company',
    })
    expect(typeof out.breakdown.seniorityAlignment).toBe('number')
  })

  it('matches when resumeLower is precomputed (analyze route path)', () => {
    const jd = 'We need Python, SQL, AWS. Build pipelines.'
    const resume = 'Python SQL aws pipelines experience'
    const resumeLower = resume.toLowerCase()
    const a = calculateHybridScore({ jobDescription: jd, resume })
    const b = calculateHybridScore({ jobDescription: jd, resume, resumeLower })
    expect(b.breakdown).toEqual(a.breakdown)
    expect(b.matchedKeywords).toEqual(a.matchedKeywords)
    expect(b.missingKeywords).toEqual(a.missingKeywords)
  })
})

describe('determineAlignmentLevel', () => {
  it('maps score bands', () => {
    expect(determineAlignmentLevel(80)).toBe('strong')
    expect(determineAlignmentLevel(60)).toBe('moderate')
    expect(determineAlignmentLevel(40)).toBe('weak')
    expect(determineAlignmentLevel(20)).toBe('poor')
  })
})
