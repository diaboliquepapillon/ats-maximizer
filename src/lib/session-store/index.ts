import type { AnalysisSession, ApplicationStatus, SessionSummary } from '@/types'
import { MAX_JOB_URL_CHARS } from '@/lib/session-constants'
import type { SessionStore } from './types'
import { createFilesystemStore } from './filesystem-store'
import { createUpstashStore } from './upstash-store'

let cached: SessionStore | null = null

function resolveStore(): SessionStore {
  if (cached) return cached
  const hasUpstash =
    Boolean(process.env.UPSTASH_REDIS_REST_URL) && Boolean(process.env.UPSTASH_REDIS_REST_TOKEN)
  cached = hasUpstash ? createUpstashStore() : createFilesystemStore()
  return cached
}

/** Reset cached store (tests only) */
export function resetSessionStoreCache(): void {
  cached = null
}

export async function saveSession(session: AnalysisSession): Promise<void> {
  return resolveStore().saveSession(session)
}

export async function getSession(id: string): Promise<AnalysisSession | null> {
  return resolveStore().getSession(id)
}

export async function listSessions(): Promise<SessionSummary[]> {
  return resolveStore().listSessions()
}

export async function deleteSession(id: string): Promise<boolean> {
  return resolveStore().deleteSession(id)
}

/** Merge tracker fields and re-persist (updates list index). */
export async function patchSession(
  id: string,
  patch: { applicationStatus?: ApplicationStatus; jobUrl?: string | null }
): Promise<boolean> {
  const store = resolveStore()
  const session = await store.getSession(id)
  if (!session) return false

  const next: AnalysisSession = { ...session }
  if (patch.applicationStatus !== undefined) {
    next.applicationStatus = patch.applicationStatus
  }
  if (patch.jobUrl !== undefined) {
    if (patch.jobUrl === null || patch.jobUrl === '') {
      next.jobUrl = undefined
    } else {
      const t = patch.jobUrl.trim()
      if (t.length > MAX_JOB_URL_CHARS) return false
      next.jobUrl = t || undefined
    }
  }

  await store.saveSession(next)
  return true
}

export function getSessionBackend(): 'upstash' | 'filesystem' {
  const hasUpstash =
    Boolean(process.env.UPSTASH_REDIS_REST_URL) && Boolean(process.env.UPSTASH_REDIS_REST_TOKEN)
  return hasUpstash ? 'upstash' : 'filesystem'
}
