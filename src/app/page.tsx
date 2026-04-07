import Link from 'next/link'
import {
  Zap,
  Target,
  FileText,
  TrendingUp,
  Shield,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  ArrowRight,
} from 'lucide-react'

const features = [
  {
    icon: Target,
    title: 'Transparent ATS score',
    description:
      'Weighted 0–100 model: keyword match (35%), skills alignment (20%), tools/platforms (15%), responsibilities (10%), formatting/readability (10%), seniority fit (10%).',
  },
  {
    icon: Zap,
    title: 'Keywords: matched vs missing',
    description:
      'See which JD terms you already hit, which are missing, plus overuse/redundancy flags — with synonym-aware matching and stuffing detection.',
  },
  {
    icon: FileText,
    title: 'Rewritten bullets + full resume',
    description:
      'Bullets follow action + task + tool + outcome when your facts support it. Get an assembled one-page, ATS-friendly plain-text resume — no tables or columns.',
  },
  {
    icon: MessageSquare,
    title: 'One tailored cover letter',
    description:
      'A single high-impact letter with an insight-led opening (never “I am writing to apply…”), role alignment, real examples, and a specific company tie-in.',
  },
  {
    icon: TrendingUp,
    title: 'Interview Talking Points',
    description:
      'Get STAR-format talking points for likely interview questions, grounded in your resume. Honest bridges for skill gaps — never fake claims.',
  },
  {
    icon: Shield,
    title: 'Truthfulness Validator',
    description:
      'Every suggestion is checked against your resume. The app flags any output that risks overstating your experience so you can review before submitting.',
  },
  {
    icon: BarChart3,
    title: 'Formatting Checker',
    description:
      'Detect ATS-unfriendly elements: tables, emojis, columns, missing sections, inconsistent dates, excessive graphics, and keyword stuffing.',
  },
  {
    icon: CheckCircle,
    title: 'Role & Tone Tuning',
    description:
      'Select your target role (software engineer, data analyst, IT support, etc.) and tone (corporate, confident, graduate, technical) for tailored output.',
  },
]

const steps = [
  {
    step: '01',
    title: 'Paste the Job Description',
    description: 'Copy the full job posting — requirements, responsibilities, and all.',
  },
  {
    step: '02',
    title: 'Paste Your Resume',
    description: 'Use plain text. The more detail you provide, the better the analysis.',
  },
  {
    step: '03',
    title: 'Role, tone & optional notes',
    description: 'Pick role context and voice. Add notes only for true extra detail your resume does not state.',
  },
  {
    step: '04',
    title: 'Get your Elite package',
    description: 'Score + breakdown, keywords, bullet rewrites, one-page resume, and one tailored cover letter.',
  },
]

const limitations = [
  'ATS scores are estimates — real ATS systems vary widely in their parsing logic',
  'AI-generated content must always be reviewed for accuracy before submitting',
  'No hiring outcomes are guaranteed — ATS compatibility is one factor among many',
  'Formatting checks are heuristic — paste plain text for best results',
]

export default function LandingPage() {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full min-w-0 overflow-x-clip bg-gradient-to-b from-slate-50 via-white to-violet-50/50">
      {/* Hero */}
      <section className="relative overflow-x-clip overflow-y-visible">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-[480px] h-[480px] bg-violet-200/40 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-100/60 rounded-full blur-3xl" />
        </div>

        <div className="container max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 pb-20 sm:pb-24 text-center">
          <div className="inline-flex max-w-full items-center gap-2 px-3 py-1.5 rounded-full border border-violet-200 bg-violet-50 text-violet-800 text-sm font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Honest AI optimisation — never fabricates experience
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-balance break-words px-1">
            <span className="text-foreground">ATS Elite</span>
            <br />
            <span className="text-gradient">Resume &amp; Cover Letter</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed text-pretty px-1">
            Job description + resume → optimised one-page resume, transparent score with breakdown,
            matched and missing keywords, rewritten bullets, and one tailored letter — truthful,
            natural, and recruiter-friendly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center px-1">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold text-base sm:text-lg hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
            >
              Start optimising free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/tracker"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 px-8 py-4 rounded-xl border border-border text-foreground font-semibold text-base sm:text-lg hover:bg-secondary transition-colors"
            >
              Career tracker
            </Link>
          </div>

          {/* Score preview */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto w-full">
            {[
              { label: 'Keywords', pct: '35%', color: 'text-violet-700' },
              { label: 'Skills', pct: '20%', color: 'text-indigo-700' },
              { label: 'Tools', pct: '15%', color: 'text-blue-700' },
              { label: 'Role + format + level', pct: '30%', color: 'text-cyan-700' },
            ].map(({ label, pct, color }) => (
              <div key={label} className="rounded-xl border border-border bg-card p-4 text-center card-glow">
                <div className={`text-2xl font-bold ${color}`}>{pct}</div>
                <div className="text-xs text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t border-border bg-white/60">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">Four steps to a stronger application.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map(({ step, title, description }) => (
              <div key={step} className="relative">
                <div className="rounded-xl border border-border bg-card p-6 card-glow h-full">
                  <div className="text-4xl font-black text-gradient opacity-60 mb-4">{step}</div>
                  <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                {step !== '04' && (
                  <div className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 z-10">
                    <ArrowRight className="w-5 h-5 text-border" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-border bg-white/60">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A complete toolkit for optimising your application — with honesty built in.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-border bg-card p-5 card-glow hover:card-glow-strong transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Limitations / Honesty section */}
      <section className="py-20 border-t border-border bg-white/60">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="max-w-2xl mx-auto rounded-2xl border border-amber-200 bg-amber-50/80 p-8">
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
              <h2 className="text-xl font-bold text-amber-900">Important Limitations</h2>
            </div>
            <ul className="space-y-3">
              {limitations.map((l) => (
                <li key={l} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500/70 mt-2 shrink-0" />
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-muted-foreground border-t border-border pt-4">
              ATS Elite is designed to present your real experience more effectively — not to fabricate
              credentials. All output should be reviewed before submission.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border bg-white/60">
        <div className="container max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to maximise your resume?
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            No account required. Paste your resume and get results in seconds.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold text-lg hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25"
          >
            Start optimising free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}
