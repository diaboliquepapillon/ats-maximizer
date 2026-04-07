import { ImageResponse } from 'next/og'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          background: 'linear-gradient(145deg, #f8fafc 0%, #eef2ff 45%, #f5f3ff 100%)',
          padding: 80,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            }}
          />
          <span style={{ fontSize: 36, fontWeight: 800, color: '#0f172a' }}>ATS Elite</span>
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: '#0f172a',
            lineHeight: 1.1,
            maxWidth: 900,
          }}
        >
          {'Resume & cover letter — optimised for ATS'}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 26,
            color: '#475569',
            maxWidth: 800,
            lineHeight: 1.4,
          }}
        >
          Transparent scoring, honest rewrites, recruiter-friendly output.
        </div>
      </div>
    ),
    { ...size }
  )
}
