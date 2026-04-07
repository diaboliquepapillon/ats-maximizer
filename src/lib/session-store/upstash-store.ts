import { Redis } from '@upstash/redis'
import type { AnalysisSession, SessionSummary } from '@/types'
import type { SessionStore } from './types'
import { INDEX_KEY, sessionKey } from './types'

const MAX_SESSIONS = 50

export function createUpstashStore(): SessionStore {
  const redis = Redis.fromEnv()

  return {
    async saveSession(session: AnalysisSession): Promise<void> {
      await redis.set(sessionKey(session.id), JSON.stringify(session))
      const raw = await redis.get<string>(INDEX_KEY)
      let index: SessionSummary[] = []
      if (raw) {
        try {
          index = typeof raw === 'string' ? JSON.parse(raw) : (raw as unknown as SessionSummary[])
        } catch {
          index = []
        }
      }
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
      const updated = [summary, ...index.filter(e => e.id !== session.id)].slice(0, MAX_SESSIONS)
      await redis.set(INDEX_KEY, JSON.stringify(updated))
    },

    async getSession(id: string): Promise<AnalysisSession | null> {
      const raw = await redis.get(sessionKey(id))
      if (raw == null) return null
      try {
        if (typeof raw === 'string') return JSON.parse(raw) as AnalysisSession
        return raw as AnalysisSession
      } catch {
        return null
      }
    },

    async listSessions(): Promise<SessionSummary[]> {
      const raw = await redis.get<string>(INDEX_KEY)
      if (!raw) return []
      try {
        return typeof raw === 'string' ? JSON.parse(raw) : (raw as unknown as SessionSummary[])
      } catch {
        return []
      }
    },

    async deleteSession(id: string): Promise<boolean> {
      const n = await redis.exists(sessionKey(id))
      const existed = typeof n === 'number' ? n > 0 : Boolean(n)
      await redis.del(sessionKey(id))
      const raw = await redis.get<string>(INDEX_KEY)
      if (!raw) return existed
      try {
        const index: SessionSummary[] =
          typeof raw === 'string' ? JSON.parse(raw) : (raw as unknown as SessionSummary[])
        const next = index.filter(e => e.id !== id)
        await redis.set(INDEX_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return existed
    },
  }
}
