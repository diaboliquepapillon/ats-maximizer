import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/shared/Navbar'

const inter = Inter({ subsets: ['latin'], display: 'swap', adjustFontFallback: true })

function siteOrigin(): string {
  const trim = (u: string) => u.replace(/\/$/, '')
  if (process.env.NEXT_PUBLIC_SITE_URL) return trim(process.env.NEXT_PUBLIC_SITE_URL)
  if (process.env.URL) return trim(process.env.URL)
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

const defaultSite = siteOrigin()

export const metadata: Metadata = {
  metadataBase: new URL(defaultSite),
  title: {
    default: 'ATS Elite — Resume & Cover Letter Generator',
    template: '%s | ATS Elite',
  },
  description:
    'ATS Elite Resume & Cover Letter Generator: transparent 0–100 score with breakdown, matched and missing keywords, rewritten bullets, one-page ATS-friendly resume, and one tailored cover letter — truthful and recruiter-friendly.',
  applicationName: 'ATS Elite',
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    siteName: 'ATS Elite',
    title: 'ATS Elite — Resume & Cover Letter Generator',
    description:
      'Optimise your resume and cover letter for ATS systems with a transparent score, keyword analysis, and truthful AI rewrites.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ATS Elite — Resume & Cover Letter Generator',
    description:
      'Transparent ATS scoring, keyword gaps, rewritten bullets, and a tailored cover letter — grounded in your real experience.',
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [{ color: 'hsl(262 83% 58%)' }],
  colorScheme: 'light',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-AU">
      <body className={`${inter.className} min-h-screen min-h-[100dvh] bg-background antialiased`}>
        <a
          href="#main-content"
          className="no-print sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="relative w-full min-w-0 overflow-x-clip">
          {children}
        </main>
        <footer className="no-print border-t border-border mt-24 py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="container max-w-6xl mx-auto px-4 text-center text-muted-foreground text-sm space-y-2">
            <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
              <Link href="/privacy" className="underline hover:text-foreground">
                Privacy
              </Link>
              <span aria-hidden className="text-border">
                |
              </span>
              <Link href="/terms" className="underline hover:text-foreground">
                Terms
              </Link>
            </p>
            <p>
              <strong className="text-foreground">Disclaimer:</strong> ATS scores are estimates based on keyword
              analysis and heuristic checks — not guarantees of hiring outcomes. Always verify generated content
              for accuracy before submitting applications.
            </p>
            <p className="text-xs">
              ATS Elite does not fabricate experience, credentials, or qualifications. All AI-generated content
              is grounded only in your provided resume and optional notes.
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
