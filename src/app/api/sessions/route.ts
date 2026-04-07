import { NextResponse } from 'next/server'
import { listSessions } from '@/lib/session-store'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const sessions = await listSessions()
    return NextResponse.json({ success: true, sessions })
  } catch (err) {
    console.error('Failed to list sessions:', err)
    return NextResponse.json({ success: false, error: 'Failed to load history' }, { status: 500 })
  }
}
