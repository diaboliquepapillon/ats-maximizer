import fs from 'fs'
import path from 'path'
import type { AnalysisSession, SessionSummary } from '@/types'
import type { SessionStore } from './types'

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data', 'sessions')

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function sessionPath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`)
}

function indexPath(): string {
  return path.join(DATA_DIR, 'index.json')
}

function readIndex(): SessionSummary[] {
  ensureDir()
  const p = indexPath()
  if (!fs.existsSync(p)) return []
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8')) as SessionSummary[]
  } catch {
    return []
  }
}

function writeIndex(entries: SessionSummary[]) {
  ensureDir()
  fs.writeFileSync(indexPath(), JSON.stringify(entries, null, 2), 'utf-8')
}

export function createFilesystemStore(): SessionStore {
  return {
    async saveSession(session: AnalysisSession): Promise<void> {
      ensureDir()
      fs.writeFileSync(sessionPath(session.id), JSON.stringify(session, null, 2), 'utf-8')
      const index = readIndex()
      const summary: SessionSummary = {
        id: session.id,
        createdAt: session.createdAt,
        jobTitle: session.result.jobTitle,
        companyName: session.result.companyName,
        role: session.role,
        atsScore: session.result.atsScore,
        alignmentLevel: session.result.alignmentLevel,
        jobUrl: session.jobUrl,
        applicationStatus: session.applicationStatus ?? 'evaluating',
      }
      const updated = [summary, ...index.filter(e => e.id !== session.id)]
      writeIndex(updated.slice(0, 50))
    },

    async getSession(id: string): Promise<AnalysisSession | null> {
      ensureDir()
      const p = sessionPath(id)
      if (!fs.existsSync(p)) return null
      try {
        return JSON.parse(fs.readFileSync(p, 'utf-8')) as AnalysisSession
      } catch {
        return null
      }
    },

    async listSessions(): Promise<SessionSummary[]> {
      return readIndex()
    },

    async deleteSession(id: string): Promise<boolean> {
      const p = sessionPath(id)
      if (!fs.existsSync(p)) return false
      fs.unlinkSync(p)
      const index = readIndex().filter(e => e.id !== id)
      writeIndex(index)
      return true
    },
  }
}
