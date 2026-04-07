import type { AnalysisSession, SessionSummary } from '@/types'

export interface SessionStore {
  saveSession(session: AnalysisSession): Promise<void>
  getSession(id: string): Promise<AnalysisSession | null>
  listSessions(): Promise<SessionSummary[]>
  deleteSession(id: string): Promise<boolean>
}

export const INDEX_KEY = 'atselite:sessions:index'
export const sessionKey = (id: string) => `atselite:session:${id}`
