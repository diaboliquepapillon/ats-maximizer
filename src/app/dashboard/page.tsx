'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Zap,
  FileText,
  Briefcase,
  ChevronDown,
  AlertCircle,
  Info,
  Loader2,
  Upload,
  Link2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { RoleType, ToneType } from '@/types'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import { MAX_JOB_URL_CHARS } from '@/lib/session-constants'

const ROLES: { value: RoleType; label: string; desc: string }[] = [
  { value: 'software-engineer', label: 'Software Engineer', desc: 'Dev, backend, frontend, full-stack' },
  { value: 'data-analyst', label: 'Data Analyst', desc: 'SQL, BI, reporting, dashboards' },
  { value: 'data-scientist', label: 'Data Scientist', desc: 'ML, statistics, modelling, research' },
  { value: 'it-support', label: 'IT Support', desc: 'Helpdesk, sysadmin, infrastructure' },
  { value: 'customer-support', label: 'Customer Support', desc: 'CX, service, account management' },
  { value: 'generic', label: 'Generic', desc: 'Any other role' },
]

const TONES: { value: ToneType; label: string; desc: string }[] = [
  { value: 'confident', label: 'Confident', desc: 'Direct, assertive, impact-first' },
  { value: 'corporate', label: 'Corporate', desc: 'Formal, polished, results-focused' },
  { value: 'technical', label: 'Technical', desc: 'Precise, engineering-first language' },
  { value: 'graduate', label: 'Graduate / Junior', desc: 'Honest about experience level' },
]

/** Keep in sync with MAX_INPUT_CHARS in src/app/api/analyze/route.ts */
const MAX_ANALYZE_INPUT_CHARS = 400_000

function maxResumeCharsForForm(f: FormState): number {
  return Math.max(
    0,
    MAX_ANALYZE_INPUT_CHARS -
      f.jobDescription.length -
      f.notes.length -
      f.coverLetter.length
  )
}

const ANALYSIS_STEPS = [
  'Scoring your resume against the job keywords…',
  'Analysing responsibilities and seniority fit…',
  'Rewriting bullets and assembling your one-page resume…',
  'Generating your tailored cover letter and interview notes…',
]

interface FormState {
  jobUrl: string
  jobDescription: string
  resume: string
  notes: string
  coverLetter: string
  role: RoleType
  tone: ToneType
}

export default function DashboardPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({
    jobUrl: '',
    jobDescription: '',
    resume: '',
    notes: '',
    coverLetter: '',
    role: 'data-scientist',
    tone: 'graduate',
  })
  const resumeFileInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef(form)
  formRef.current = form
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorRef, setErrorRef] = useState<string | null>(null)
  const [setupMsg, setSetupMsg] = useState<string | null>(null)
  const [showCoverLetterField, setShowCoverLetterField] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [sampleLoading, setSampleLoading] = useState(false)

  const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

  useEffect(() => {
    if (!loading) {
      setProgressStep(0)
      setElapsedSec(0)
      return
    }
    const stepTimer = window.setInterval(() => {
      setProgressStep(i => (i + 1) % ANALYSIS_STEPS.length)
    }, 6000)
    const clock = window.setInterval(() => setElapsedSec(s => s + 1), 1000)
    return () => {
      window.clearInterval(stepTimer)
      window.clearInterval(clock)
    }
  }, [loading])

  const handleResumeFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return

    const name = file.name.toLowerCase()
    if (!name.endsWith('.txt') && !name.endsWith('.md')) {
      setError('Please choose a .txt or .md file.')
      input.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      const current = formRef.current
      const cap = maxResumeCharsForForm(current)
      if (text.length > cap) {
        setError(
          `That file is too long for the current job description and notes (${text.length} chars; resume may use up to ${cap} chars so the total request stays under ${MAX_ANALYZE_INPUT_CHARS}).`
        )
        return
      }
      setError(null)
      setForm({ ...current, resume: text })
    }
    reader.onerror = () => {
      setError('Could not read that file. Try pasting the text instead.')
    }
    reader.readAsText(file, 'UTF-8')
    input.value = ''
  }, [])

  const loadSample = useCallback(async () => {
    setSampleLoading(true)
    setError(null)
    setErrorRef(null)
    try {
      const res = await fetch('/api/sample')
      const text = await res.text()
      let data: { jobDescription?: string; resume?: string }
      try {
        data = JSON.parse(text) as { jobDescription?: string; resume?: string }
      } catch {
        throw new Error('Could not load sample data.')
      }
      if (!data.jobDescription || !data.resume) {
        throw new Error('Sample data is incomplete.')
      }
      setForm(f => ({
        ...f,
        jobUrl: '',
        jobDescription: data.jobDescription ?? '',
        resume: data.resume ?? '',
        role: 'data-scientist',
        tone: 'graduate',
      }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load sample.')
    } finally {
      setSampleLoading(false)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.jobDescription.trim() || !form.resume.trim()) {
      setError('Please paste both a job description and your resume.')
      setErrorRef(null)
      return
    }
    if (wordCount(form.resume) < 30) {
      setError('Your resume seems too short. Please paste the full plain text of your resume.')
      setErrorRef(null)
      return
    }

    setLoading(true)
    setError(null)
    setErrorRef(null)
    setSetupMsg(null)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescription: form.jobDescription,
          resume: form.resume,
          notes: form.notes.trim() || undefined,
          coverLetter: form.coverLetter || undefined,
          jobUrl: form.jobUrl.trim() || undefined,
          role: form.role,
          tone: form.tone,
        }),
      })

      const raw = await response.text()
      let data: {
        success?: boolean
        error?: string
        errorRef?: string
        sessionId?: string
        setupInstructions?: string
      }
      try {
        data = JSON.parse(raw) as typeof data
      } catch {
        throw new Error(
          response.status >= 500
            ? 'The server returned an invalid response. Please try again.'
            : 'Could not read the server response.'
        )
      }

      if (!response.ok || !data.success) {
        if (data.errorRef) setErrorRef(data.errorRef)
        const ref = data.errorRef ? ` (support ref: ${data.errorRef})` : ''
        throw new Error((data.error || 'Analysis failed') + ref)
      }

      if (data.setupInstructions) {
        setSetupMsg(data.setupInstructions)
      }

      router.push(`/results/${data.sessionId}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(msg)
      const refMatch = msg.match(/support ref: ([a-z0-9-]+)/i)
      if (refMatch) setErrorRef(refMatch[1] ?? null)
      setLoading(false)
    }
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))] w-full min-w-0 bg-gradient-to-b from-transparent to-violet-50/30 min-h-[calc(100dvh-4rem)]">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            ATS Elite <span className="text-gradient">Resume &amp; Letter</span>
          </h1>
          <p className="text-muted-foreground">
            Job description + resume → scored alignment, keyword gaps, rewritten bullets, one-page resume,
            and a tailored cover letter. Plain text works best.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSample}
          disabled={sampleLoading || loading}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 disabled:opacity-50"
        >
          {sampleLoading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <FileText className="w-4 h-4" aria-hidden />}
          Load sample JD &amp; resume
        </button>
      </div>

      <div className="mb-6 rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-3 text-sm text-slate-700 space-y-2">
        <p>
          <strong className="text-foreground">OpenRouter:</strong> Add{' '}
          <code className="text-xs px-1 py-0.5 rounded bg-white/80 border border-violet-200">OPENROUTER_API_KEY</code>{' '}
          and optional{' '}
          <code className="text-xs px-1 py-0.5 rounded bg-white/80 border border-violet-200">MODEL_NAME</code> in{' '}
          <code className="text-xs px-1 py-0.5 rounded bg-white/80 border border-violet-200">.env.local</code> — see{' '}
          <code className="text-xs px-1 py-0.5 rounded bg-white/80 border border-violet-200">.env.example</code>.
          Without a key, you still get keyword scoring; AI tailoring is disabled.
        </p>
        <p className="text-muted-foreground">
          <strong className="text-foreground">Defaults:</strong> Target role starts as <strong>Data Scientist</strong> and tone as{' '}
          <strong>Graduate / Junior</strong> — change them if your posting is different (e.g. Data Analyst, senior IC).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        aria-busy={loading}
        noValidate
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <SelectCard
            label="Target Role"
            icon={Briefcase}
            options={ROLES}
            value={form.role}
            onChange={(v) => setForm(f => ({ ...f, role: v as RoleType }))}
          />
          <SelectCard
            label="Tone"
            icon={Zap}
            options={TONES}
            value={form.tone}
            onChange={(v) => setForm(f => ({ ...f, tone: v as ToneType }))}
          />
        </div>

        <div className="rounded-xl border border-border bg-card p-4 card-glow">
          <label
            htmlFor="jobUrl"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2"
          >
            <Link2 className="w-4 h-4" aria-hidden />
            Job posting URL (optional)
          </label>
          <input
            id="jobUrl"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://…"
            value={form.jobUrl}
            onChange={e =>
              setForm(f => ({
                ...f,
                jobUrl: e.target.value.slice(0, MAX_JOB_URL_CHARS),
              }))
            }
            disabled={loading}
            className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />
          <p className="text-xs text-muted-foreground mt-2">
            For your tracker only — paste the full job description below; this app does not fetch the URL automatically.
          </p>
        </div>

        <TextAreaField
          id="jd"
          label="Job Description"
          icon={FileText}
          placeholder="Paste the full job description here — include requirements, responsibilities, and qualifications..."
          value={form.jobDescription}
          onChange={(v) => setForm(f => ({ ...f, jobDescription: v }))}
          rows={10}
          wordCount={wordCount(form.jobDescription)}
          hint="Include the full posting for best results."
          disabled={loading}
        />

        <TextAreaField
          id="resume"
          label="Your Resume"
          icon={FileText}
          placeholder="Paste your resume as plain text here — include all sections: summary, experience, skills, education..."
          value={form.resume}
          onChange={(v) => setForm(f => ({ ...f, resume: v }))}
          rows={14}
          wordCount={wordCount(form.resume)}
          hint="Plain text only. Remove headers, footers, and graphics before pasting — or load a .txt / .md file below."
          disabled={loading}
          toolbar={
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={resumeFileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                className="sr-only"
                aria-label="Load resume from text file"
                onChange={handleResumeFile}
                disabled={loading}
              />
              <button
                type="button"
                disabled={loading}
                onClick={() => resumeFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden />
                Load from .txt or .md
              </button>
              <span className="text-xs text-muted-foreground">
                Total pasted text limit {MAX_ANALYZE_INPUT_CHARS.toLocaleString()} characters (job + resume + notes + letter).
              </span>
            </div>
          }
        />

        <TextAreaField
          id="notes"
          label="Optional experience notes"
          icon={FileText}
          placeholder="e.g. metrics you can verify, tools you used in a project, context the resume does not spell out — never invent; only clarify what is true..."
          value={form.notes}
          onChange={(v) => setForm(f => ({ ...f, notes: v }))}
          rows={5}
          wordCount={wordCount(form.notes)}
          hint="Helps the model reframe your real experience. It will not fabricate facts from this field."
          disabled={loading}
        />

        <div>
          <button
            type="button"
            onClick={() => setShowCoverLetterField(v => !v)}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3 disabled:opacity-50"
          >
            <ChevronDown
              className={cn(
                'w-4 h-4 transition-transform',
                showCoverLetterField ? 'rotate-180' : ''
              )}
              aria-hidden
            />
            Add existing cover letter (optional — helps tailor the output)
          </button>

          {showCoverLetterField && (
            <TextAreaField
              id="cl"
              label="Current Cover Letter (optional)"
              icon={FileText}
              placeholder="Paste your existing cover letter here if you have one..."
              value={form.coverLetter}
              onChange={(v) => setForm(f => ({ ...f, coverLetter: v }))}
              rows={8}
              wordCount={wordCount(form.coverLetter)}
              hint="Optional. Including it helps the AI understand your writing style."
              disabled={loading}
            />
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />
            <div>
              <p>{error}</p>
              {errorRef && (
                <p className="mt-2 text-xs opacity-80 font-mono">
                  Error reference: {errorRef} — include this if you contact support.
                </p>
              )}
            </div>
          </div>
        )}

        {setupMsg && (
          <div className="flex items-start gap-3 p-4 rounded-lg border border-amber-200 bg-amber-50 text-amber-950 text-sm">
            <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />
            <span>{setupMsg}</span>
          </div>
        )}

        {loading && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="rounded-xl border border-border bg-card p-4 card-glow"
          >
            <p className="text-sm font-medium text-foreground mb-1">{ANALYSIS_STEPS[progressStep]}</p>
            <p className="text-xs text-muted-foreground mb-3">
              Elapsed {elapsedSec}s — large job postings and slow models can take one to several minutes.
            </p>
            <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
              {ANALYSIS_STEPS.map((s, i) => (
                <li key={s} className={i === progressStep ? 'text-primary font-medium' : ''}>
                  {s.replace(/…$/, '')}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={loading}
            className={cn(
              'w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all min-h-[48px]',
              loading
                ? 'bg-primary/50 text-primary-foreground/50 cursor-not-allowed'
                : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40'
            )}
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                Analysing…
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" aria-hidden />
                Generate ATS Elite package
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-muted-foreground border-t border-border pt-4">
          Sessions are stored on disk for local development, or in Upstash Redis when configured for serverless
          deployments. Your resume text is sent to your configured LLM provider for AI features. Review all output
          before applying.
        </p>
      </form>
    </div>
  )
}

interface SelectCardProps {
  label: string
  icon: React.ElementType
  options: { value: string; label: string; desc: string }[]
  value: string
  onChange: (v: string) => void
}

function SelectCard({ label, icon: Icon, options, value, onChange }: SelectCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 card-glow">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
        <Icon className="w-4 h-4" aria-hidden />
        {label}
      </div>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'text-left px-3 py-2.5 rounded-lg border text-sm transition-all',
              opt.value === value
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary'
            )}
          >
            <div className="font-medium">{opt.label}</div>
            <div className="text-xs opacity-70 mt-0.5">{opt.desc}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

interface TextAreaFieldProps {
  id: string
  label: string
  icon: React.ElementType
  placeholder: string
  value: string
  onChange: (v: string) => void
  rows: number
  wordCount: number
  hint?: string
  disabled?: boolean
  toolbar?: React.ReactNode
}

function TextAreaField({
  id,
  label,
  icon: Icon,
  placeholder,
  value,
  onChange,
  rows,
  wordCount,
  hint,
  disabled,
  toolbar,
}: TextAreaFieldProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 card-glow">
      <div className="flex items-center justify-between mb-3 gap-2">
        <label
          htmlFor={id}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground min-w-0"
        >
          <Icon className="w-4 h-4 shrink-0" aria-hidden />
          {label}
        </label>
        <span className="text-xs text-muted-foreground shrink-0">{wordCount} words</span>
      </div>
      {toolbar && <div className="mb-3">{toolbar}</div>}
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className="w-full min-w-0 max-w-full bg-transparent text-foreground text-base md:text-sm placeholder:text-muted-foreground/50 resize-y min-h-[6rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-md leading-relaxed disabled:opacity-60"
      />
      {hint && (
        <p className="mt-2 text-xs text-muted-foreground/70 border-t border-border/50 pt-2">
          {hint}
        </p>
      )}
    </div>
  )
}
