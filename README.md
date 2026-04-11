# ATS Maximizer AI

A production-ready web app that helps job seekers tailor their resume and cover letter to a job description, maximize ATS (Applicant Tracking System) compatibility, and land more interviews.

## Features

- **Hybrid ATS Score** — Transparent scoring across 6 dimensions (keyword match 35%, required skills 20%, tools/platforms 15%, education/certs 10%, formatting 10%, responsibility alignment 10%)
- **Keyword Gap Analysis** — Matched vs missing keywords with synonym normalization and stuffing detection
- **AI-Rewritten Bullets** — Experience bullets rewritten with strong action verbs, grounded only in your actual experience
- **Optimized Summary & Skills** — Professional summary and skills section tuned to the job description
- **3 Cover Letter Versions** — Concise, standard, and strong versions tailored to the role
- **Interview Talking Points** — STAR-format prep grounded in your resume
- **Formatting Checker** — Heuristic detection of ATS-unfriendly elements
- **Section Gap Analysis** — Section-by-section review of alignment
- **Truthfulness Validator** — Flags any output that risks overstating experience
- **Role & Tone Selectors** — 6 roles × 4 tones for targeted output
- **Export** — Download as plain text or markdown
- **Career tracker** — Saved evaluations with optional posting URL and pipeline status (up to 50 sessions)

## Career-Ops upstream (Santifer)

The **[santifer/career-ops](https://github.com/santifer/career-ops)** project (MIT) is vendored as a **Git submodule** under [`external/career-ops`](./external/career-ops). It is the multi-mode Claude Code system described at [santifer.io/career-ops-system](https://santifer.io/career-ops-system) — separate from this Next.js app. After cloning, run:

```bash
git submodule update --init --recursive
```

See [`external/README.md`](./external/README.md). Netlify builds set `GIT_SUBMODULE_STRATEGY=recursive` in `netlify.toml` so the submodule is checked out on deploy.

## Tech Stack

- **Framework**: Next.js 14 with TypeScript (App Router)
- **Styling**: Tailwind CSS with custom dark theme
- **UI**: Custom components built on Radix UI primitives
- **Storage**: Local JSON file storage (no database required)
- **LLM**: Pluggable provider — OpenRouter, HuggingFace, or Ollama

## Troubleshooting

| Problem | What to do |
|--------|------------|
| **404 on CSS/JS** (`layout.css`, `main-app.js`) | The app is pinned to **port 3000** (`package.json`). Open **http://localhost:3000** — not 3001 if Next picked another port elsewhere. |
| **AI features disabled / scoring only** | Create `.env.local` from `.env.example`, set **`OPENROUTER_API_KEY`** (or HF/Ollama), and **`MODEL_NAME`**. Restart `npm run dev`. |
| **429 Too many analyses** | Rate limiting is enabled. Wait a minute and retry, or adjust limits in `src/lib/rate-limit.ts` for local dev. |
| **Sessions disappear on deploy** | Without **Upstash** (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`), sessions use **`data/sessions/`** on the server filesystem — ephemeral on Vercel/serverless. Add Upstash for persistence. |
| **Request too large (413)** | Total pasted text (JD + resume + notes + letter) must stay under **400,000 characters**. Shorten paste or trim sections. |
| **Weak or empty strategist panels** | Some models return malformed JSON; try another **`MODEL_NAME`** on OpenRouter. Keyword scoring still runs without the LLM. |

### Commands

```bash
npm install          # dependencies
npm run dev          # http://localhost:3000
npm test             # unit tests
npm run bench        # scoring benchmarks (Vitest)
npm run build        # production build check
npm run test:e2e     # Playwright (run dev on 3000 in another terminal first)
```

## Setup

### 1. Clone and Install

```bash
cd "ats-maximizer"
npm install
```

### 2. Configure LLM Provider

Copy the example environment file:

```bash
cp .env.example .env.local
```

Then edit `.env.local` and add at least one provider key:

#### Option A: OpenRouter (Recommended — free tier available)

1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Create a free API key
3. Set `OPENROUTER_API_KEY=your_key_here`
4. Set `MODEL_NAME=mistralai/mistral-7b-instruct:free` (or any model you prefer)

#### Option B: HuggingFace Inference API

1. Sign up at [huggingface.co](https://huggingface.co)
2. Create an access token under Settings → Access Tokens
3. Set `HUGGINGFACE_API_KEY=your_key_here`
4. Set `MODEL_NAME=mistralai/Mistral-7B-Instruct-v0.2`

#### Option C: Local Ollama (Fully local, no cost)

1. Install [Ollama](https://ollama.ai)
2. Run: `ollama pull mistral && ollama serve`
3. Set `OLLAMA_BASE_URL=http://localhost:11434`
4. Set `MODEL_NAME=mistral`

> **No provider configured?** The app still works — it will run keyword scoring and formatting checks locally. AI rewrites, cover letters, and interview tips require a provider.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Build for Production

```bash
npm run build
npm start
```

## Deploy on Netlify

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In [Netlify](https://app.netlify.com) → **Add new site** → **Import an existing project** → pick the repo.
3. Build settings are read from **`netlify.toml`** (`npm run build`, Node 20). Netlify detects Next.js and uses the OpenNext adapter automatically.
4. Under **Site configuration → Environment variables**, add at least:
   - **`OPENROUTER_API_KEY`** and **`MODEL_NAME`** (or other provider vars from `.env.example`) for AI features.
   - **`UPSTASH_REDIS_REST_URL`** and **`UPSTASH_REDIS_REST_TOKEN`** if you want sessions and rate limits to persist on serverless (recommended for production).
5. Optional: **`NEXT_PUBLIC_SITE_URL`** = your canonical URL (e.g. `https://your-domain.com`). If omitted, the app uses Netlify’s **`URL`** for metadata and Open Graph.
6. Redeploy after changing env vars.

Long-running **`/api/analyze`** requests can hit **function time limits** on lower Netlify tiers; use a responsive model or a higher timeout plan if analyses fail with timeouts.

## Usage

1. Go to `/dashboard`
2. Select your **target role** and **tone**
3. Paste the **full job description**
4. Paste your **resume as plain text**
5. Click **Generate ATS Elite package** (or your primary action button on the form)
6. Review your results at `/results/[id]`
7. Manage saved runs at **`/tracker`** (past `/history` URLs redirect here)

### Sample Data

A sample job description and resume are included in `data/seed.json` for testing.

## Project Structure

```
ats-maximizer/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # Global styles
│   │   ├── dashboard/page.tsx          # Analysis form
│   │   ├── results/[id]/page.tsx       # Results view
│   │   ├── tracker/page.tsx            # Career tracker (saved sessions)
│   │   └── api/
│   │       ├── analyze/route.ts        # Main analysis endpoint
│   │       └── sessions/
│   │           ├── route.ts            # List sessions
│   │           └── [id]/route.ts       # Get/delete session
│   ├── components/
│   │   ├── shared/                     # Navbar, CopyButton, Spinner
│   │   └── results/                    # ScoreGauge, Keywords, Bullets, etc.
│   ├── lib/
│   │   ├── providers/index.ts          # LLM adapter (OpenRouter/HF/Ollama)
│   │   ├── scoring/
│   │   │   ├── index.ts               # Hybrid score calculator
│   │   │   ├── keywords.ts            # Keyword extraction & normalization
│   │   │   └── formatting.ts          # ATS formatting checks
│   │   ├── prompts/index.ts           # Prompt templates
│   │   ├── session-store/             # Filesystem or Upstash sessions
│   │   └── utils.ts                   # Utilities + export generators
│   └── types/index.ts                 # TypeScript interfaces
├── data/
│   ├── seed.json                       # Sample test data
│   └── sessions/                       # Created at runtime (gitignored)
├── external/
│   ├── README.md                       # Submodule: santifer/career-ops (MIT)
│   └── career-ops/                     # git submodule (run submodule init)
├── .env.example                        # Environment variable template
└── README.md
```

## Scoring Methodology

The ATS score is a **weighted composite** across 6 dimensions:

| Dimension | Weight | Method |
|-----------|--------|--------|
| Keyword Match | 35% | Extracted JD keywords vs resume — regex + synonym normalization |
| Required Skills | 20% | Hard/soft skills from JD vs resume — keyword matching |
| Tools & Platforms | 15% | Tech tools, software, languages — pattern matching |
| Education & Certs | 10% | Required education levels and certifications |
| Formatting | 10% | Heuristic check for ATS-unfriendly elements |
| Responsibility Alignment | 10% | LLM-assessed (falls back to keyword overlap) |

Keyword stuffing (4+ repetitions) triggers a penalty of up to 20 points on the keyword score.

## LLM Provider Architecture

The app uses an **adapter pattern** for LLM providers:

```
getProvider() → OpenRouterProvider | HuggingFaceProvider | OllamaProvider
```

All providers implement the `LLMProvider` interface:
- `generate(messages, options): Promise<string>`
- `isAvailable(): boolean`

To add a new provider, implement the interface in `src/lib/providers/index.ts`.

## Limitations

> **Important: Please read before using**

1. **ATS scores are estimates.** Real ATS systems (Workday, Greenhouse, Lever, iCIMS, Taleo) vary widely in how they parse and score resumes. This tool provides a keyword-based estimate that may not reflect your actual score in any specific system.

2. **No guaranteed hiring outcomes.** A higher ATS score does not guarantee interviews or job offers. ATS compatibility is one factor among many.

3. **AI-generated content must be reviewed.** All suggestions are generated based on your resume. You must verify every piece of generated content for accuracy, truthfulness, and relevance before submitting.

4. **Formatting checks are heuristic.** The app analyzes pasted plain text. Actual PDF/Word formatting issues may differ. Use the heuristic warnings as a guide, not a definitive verdict.

5. **The app does not fabricate experience.** Prompts are engineered to prevent hallucinated credentials, but AI models can occasionally make mistakes. Always review generated output carefully.

6. **Privacy.** Your resume and job description are sent to your configured LLM provider (OpenRouter, HuggingFace, or Ollama). If using a local Ollama instance, data never leaves your machine. Review your provider's privacy policy before submitting sensitive information.

7. **Secrets.** Never commit API keys. Put real keys only in **`.env.local`** (gitignored) or your host’s environment settings. If a key was ever pushed to Git, **revoke it in the provider dashboard** and create a new one — rewriting history does not guarantee copies on forks or mirrors.

## Contributing

Issues and PRs welcome. This is an MVP — there's room to improve scoring algorithms, add more providers, and enhance the UI.

## License

MIT
