import { NextRequest, NextResponse } from 'next/server'
import { getSession, deleteSession, patchSession } from '@/lib/session-store'
import { normalizeSession } from '@/lib/sessionNormalize'
import type { ApplicationStatus, SessionPatchRequest } from '@/types'
import { MAX_JOB_URL_CHARS } from '@/lib/session-constants'

const APPLICATION_STATUSES: ApplicationStatus[] = [
  'evaluating',
  'shortlisted',
  'applied',
  'rejected',
  'archived',
]

function isApplicationStatus(v: unknown): v is ApplicationStatus {
  return typeof v === 'string' && (APPLICATION_STATUSES as string[]).includes(v)
}

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession(params.id)
  if (!session) {
    return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })
  }
  return NextResponse.json({ success: true, session: normalizeSession(session) })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const deleted = await deleteSession(params.id)
  if (!deleted) {
    return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: SessionPatchRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const patch: { applicationStatus?: ApplicationStatus; jobUrl?: string | null } = {}

  if (body.applicationStatus !== undefined) {
    if (!isApplicationStatus(body.applicationStatus)) {
      return NextResponse.json({ success: false, error: 'Invalid applicationStatus' }, { status: 400 })
    }
    patch.applicationStatus = body.applicationStatus
  }

  if (body.jobUrl !== undefined) {
    if (body.jobUrl !== null && typeof body.jobUrl !== 'string') {
      return NextResponse.json({ success: false, error: 'jobUrl must be a string or null' }, { status: 400 })
    }
    if (typeof body.jobUrl === 'string' && body.jobUrl.trim().length > MAX_JOB_URL_CHARS) {
      return NextResponse.json(
        { success: false, error: `jobUrl too long (max ${MAX_JOB_URL_CHARS})` },
        { status: 400 }
      )
    }
    patch.jobUrl = body.jobUrl
  }

  if (patch.applicationStatus === undefined && patch.jobUrl === undefined) {
    return NextResponse.json({ success: false, error: 'No valid fields to update' }, { status: 400 })
  }

  const ok = await patchSession(params.id, patch)
  if (!ok) {
    return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 })
  }

  const session = await getSession(params.id)
  return NextResponse.json({
    success: true,
    session: session ? normalizeSession(session) : undefined,
  })
}
