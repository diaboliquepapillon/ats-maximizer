import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'Terms of use for the ATS Elite resume and cover letter generator.',
}

export default function TermsPage() {
  return (
    <div className="container max-w-3xl mx-auto px-4 sm:px-6 py-12 max-w-none">
      <h1 className="text-3xl font-bold text-foreground mb-6">Terms of use</h1>
      <p className="text-muted-foreground leading-relaxed mb-4">
        By using ATS Elite, you agree to the following. If you do not agree, do not use the service.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">No guarantees</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        ATS scores are estimates only. The tool does not guarantee interviews, callbacks, or hiring outcomes.
        Applicant tracking systems vary; your results may differ in production.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">AI output</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Generated text may contain errors or awkward phrasing. You must review and edit all output. You are
        solely responsible for the accuracy of anything you submit to employers. Do not claim experience,
        tools, or credentials you do not have.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Acceptable use</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Do not use the app to harass, spam, or overload infrastructure. Automated bulk use may be rate limited
        when optional protections are enabled.
      </p>
      <h2 className="text-xl font-semibold text-foreground mt-8 mb-3">Liability</h2>
      <p className="text-muted-foreground leading-relaxed mb-8">
        The software is provided “as is” without warranties. To the extent permitted by law, operators of this
        instance are not liable for damages arising from use of the tool or reliance on its scores or generated
        text.
      </p>
      <Link href="/" className="text-primary hover:underline">
        ← Back to home
      </Link>
    </div>
  )
}
