import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const p = path.join(process.cwd(), 'data', 'seed.json')
    const raw = fs.readFileSync(p, 'utf-8')
    const data = JSON.parse(raw) as {
      sampleJD?: { description?: string; title?: string; company?: string }
      sampleResume?: { content?: string }
    }
    return NextResponse.json({
      jobDescription: data.sampleJD?.description ?? '',
      jobTitle: data.sampleJD?.title ?? '',
      companyName: data.sampleJD?.company ?? '',
      resume: data.sampleResume?.content ?? '',
    })
  } catch {
    return NextResponse.json(
      { error: 'Sample data unavailable', jobDescription: '', resume: '' },
      { status: 404 }
    )
  }
}
