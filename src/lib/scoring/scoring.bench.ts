import { bench, describe } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { calculateHybridScore } from './index'

const seedPath = join(process.cwd(), 'data/seed.json')
const seed = JSON.parse(readFileSync(seedPath, 'utf-8')) as {
  sampleJD: { description: string }
  sampleResume: { content: string }
}

const jdSmall = seed.sampleJD.description
const resumeSmall = seed.sampleResume.content

/** ~upper-mid size payloads (still well under API max) */
const jdMedium = jdSmall.repeat(25)
const resumeMedium = resumeSmall.repeat(12)

/** Stress size similar to large paste limits */
const jdLarge = jdSmall.repeat(120)
const resumeLarge = resumeSmall.repeat(45)

describe('calculateHybridScore', () => {
  bench('seed (small)', () => {
    calculateHybridScore({ jobDescription: jdSmall, resume: resumeSmall })
  })

  bench('medium (~25× JD, ~12× resume)', () => {
    calculateHybridScore({ jobDescription: jdMedium, resume: resumeMedium })
  })

  bench('large (~120× JD, ~45× resume)', () => {
    calculateHybridScore({ jobDescription: jdLarge, resume: resumeLarge })
  })
})
