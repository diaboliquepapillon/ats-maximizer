import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How ATS Elite handles your data, storage, and third-party services.',
}

export default function PrivacyPage() {
  return (
    <div className="container max-w-3xl mx-auto px-4 sm:px-6 py-12 max-w-none">
      <h1 className="text-3xl font-bold text-foreground mb-6">Privacy</h1>
      <p className="text-muted-foreground leading-relaxed mb-4">
        ATS Elite helps you refine resumes and cover letters. This page summarizes what happens to information
        you submit in the app.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">What you submit</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You may paste a job description, your resume, optional notes, and an optional existing cover letter. That
        content is sent to this application’s server to compute scores and, when configured, to your chosen LLM
        provider to generate suggestions.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Where it is stored</h2>
      <ul className="list-disc pl-5 text-muted-foreground space-y-2 mb-4">
        <li>
          <strong className="text-foreground">Local / self-hosted:</strong> sessions may be written to disk under
          your configured <code className="text-primary">DATA_DIR</code> (default <code className="text-primary">data/sessions</code>).
        </li>
        <li>
          <strong className="text-foreground">Serverless with Upstash:</strong> when{' '}
          <code className="text-primary">UPSTASH_REDIS_REST_URL</code> and{' '}
          <code className="text-primary">UPSTASH_REDIS_REST_TOKEN</code> are set, session JSON is stored in your
          Redis database instead of the local filesystem.
        </li>
      </ul>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Third parties</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you enable an LLM provider (e.g. OpenRouter, Hugging Face, or Ollama), resume and job text are sent to
        that provider under their terms. ATS Elite does not sell your data. Review your provider’s privacy policy
        for retention, logging, and training use.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Your responsibility</h2>
      <p className="text-muted-foreground leading-relaxed mb-8">
        Do not paste information you are not allowed to share. You are responsible for verifying all generated
        content before submitting applications.
      </p>
      <Link href="/" className="text-primary hover:underline">
        ← Back to home
      </Link>
    </div>
  )
}
