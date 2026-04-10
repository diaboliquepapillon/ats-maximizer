// ============================================================
// Keyword Extraction & Normalization Utilities
// ============================================================
import type { ExtractedKeywords } from '@/types'

// Stop words to filter out from keyword extraction
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'must', 'can', 'we', 'you', 'they', 'our', 'your', 'their', 'this',
  'that', 'these', 'those', 'it', 'its', 'not', 'no', 'as', 'if', 'so',
  'than', 'then', 'when', 'where', 'who', 'which', 'how', 'all', 'each',
  'both', 'other', 'some', 'such', 'new', 'old', 'own', 'same', 'great',
  'very', 'just', 'also', 'well', 'get', 'use', 'work', 'make', 'need',
  'including', 'related', 'strong', 'good', 'able', 'ensure', 'provide',
  'support', 'help', 'experience', 'knowledge', 'ability', 'skills',
  'excellent', 'required', 'preferred', 'minimum', 'equivalent',
  'working', 'proven', 'demonstrated', 'understanding', 'solid',
  'collaborate', 'team', 'within', 'across', 'multiple',
])

// Known tech tools / platforms pattern
const TECH_PATTERNS = [
  /\b(AWS|GCP|Azure|S3|EC2|Lambda|RDS|EMR|ECS|EKS|IAM)\b/gi,
  /\b(Python|JavaScript|TypeScript|Java|Go|Rust|C\+\+|C#|Ruby|PHP|Swift|Kotlin|Scala)\b/gi,
  /\b(React|Next\.?js|Vue\.?js|Angular|Svelte|Node\.?js|Express|FastAPI|Django|Flask|Spring)\b/gi,
  /\b(SQL|MySQL|PostgreSQL|MongoDB|Redis|Elasticsearch|DynamoDB|Cassandra|SQLite)\b/gi,
  /\b(TensorFlow|PyTorch|Keras|scikit-learn|pandas|numpy|scipy|matplotlib|seaborn|Hugging Face)\b/gi,
  /\b(Docker|Kubernetes|Terraform|Ansible|Jenkins|GitLab CI|GitHub Actions|CircleCI)\b/gi,
  /\b(Tableau|Power BI|Looker|Grafana|Kibana|Splunk|Datadog|New Relic)\b/gi,
  /\b(Excel|Google Sheets|JIRA|Confluence|Notion|Salesforce|HubSpot|Zendesk)\b/gi,
  /\b(Git|GitHub|GitLab|Bitbucket|SVN|Mercurial)\b/gi,
  /\b(Linux|Unix|Windows Server|macOS|Ubuntu|CentOS|RHEL)\b/gi,
  /\b(REST|GraphQL|gRPC|SOAP|API|microservices|serverless)\b/gi,
  /\b(Spark|Kafka|Hadoop|Flink|Databricks|Snowflake|dbt|Airflow|Luigi)\b/gi,
  /\b(LLM|GPT|BERT|transformer|NLP|computer vision|deep learning|machine learning|AI)\b/gi,
  /\b(Agile|Scrum|Kanban|DevOps|CI\/CD|TDD|BDD)\b/gi,
]

// Certification patterns
const CERT_PATTERNS = [
  /\b(AWS Certified|Google Cloud Certified|Azure Certified|CPA|CFA|PMP|CISSP|CEH|CCNA|CCNP)\b/gi,
  /\b(CompTIA [A-Z]+\+?|Certified [A-Z][a-z]+ [A-Z][a-z]+)\b/g,
  /\b(ITIL|Six Sigma|Lean|ISO \d+)\b/gi,
  /\b([A-Z]{2,6} [Cc]ertif(?:ied|ication))\b/g,
  /\bcertif(?:ied|ication)\b/gi,
]

// Education patterns
const EDU_PATTERNS = [
  /\b(bachelor'?s?|master'?s?|phd|doctorate|associate'?s?|mba|bs|ms|ba|ma|bsc|msc)\b/gi,
  /\b(computer science|information technology|information systems|data science|engineering|mathematics|statistics|business|finance|accounting)\b/gi,
  /\b(degree|diploma|certification|bootcamp)\b/gi,
]

// Soft skills
const SOFT_SKILL_PATTERNS = [
  /\b(communication|written communication|verbal communication)\b/gi,
  /\b(leadership|team lead|mentoring|coaching)\b/gi,
  /\b(problem.solving|critical thinking|analytical)\b/gi,
  /\b(collaboration|cross.functional|stakeholder)\b/gi,
  /\b(time management|prioritization|multitask)\b/gi,
  /\b(detail.oriented|attention to detail)\b/gi,
  /\b(self.motivated|initiative|proactive)\b/gi,
  /\b(adaptable|flexible|fast.learner)\b/gi,
  /\b(customer.facing|client.facing|presentation)\b/gi,
]

/** Normalize a keyword: lowercase, trim, collapse whitespace */
export function normalizeKeyword(kw: string): string {
  return kw.toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.,;:!?()[\]{}'"]/g, '')
}

/** Synonym map for common tech terms */
const SYNONYM_MAP: Record<string, string> = {
  'js': 'javascript',
  'ts': 'typescript',
  'py': 'python',
  'ml': 'machine learning',
  'ai': 'artificial intelligence',
  'dl': 'deep learning',
  'nlp': 'natural language processing',
  'cv': 'computer vision',
  'sql': 'sql',
  'nosql': 'nosql',
  'k8s': 'kubernetes',
  'tf': 'tensorflow',
  'pt': 'pytorch',
  'react.js': 'react',
  'reactjs': 'react',
  'next.js': 'nextjs',
  'node.js': 'nodejs',
  'vue.js': 'vuejs',
  'restful': 'rest',
  'rest api': 'rest',
  'restful api': 'rest',
  'amazon web services': 'aws',
  'google cloud platform': 'gcp',
  'microsoft azure': 'azure',
  'power bi': 'power bi',
  'ci/cd': 'cicd',
  'ci cd': 'cicd',
  'devops': 'devops',
  'git hub': 'github',
}

export function canonicalize(kw: string): string {
  const normalized = normalizeKeyword(kw)
  return SYNONYM_MAP[normalized] ?? normalized
}

/** Map canonical form → alias strings that normalize to it (built once; avoids O(n) synonym scans per keyword). */
const ALIASES_BY_CANON: Map<string, readonly string[]> = (() => {
  const bucket = new Map<string, Set<string>>()
  for (const [alias, canonical] of Object.entries(SYNONYM_MAP)) {
    let set = bucket.get(canonical)
    if (!set) {
      set = new Set()
      bucket.set(canonical, set)
    }
    set.add(alias)
  }
  const out = new Map<string, readonly string[]>()
  for (const [canon, set] of bucket) {
    out.set(canon, [...set])
  }
  return out
})()

/**
 * Fast path when the resume is already lowercased: O(1) per synonym bucket instead of scanning the whole map,
 * and no repeated full-string lowercase.
 */
export function keywordMatchesResume(keyword: string, resumeLower: string): boolean {
  const canon = canonicalize(keyword)

  if (resumeLower.includes(canon)) return true

  const singular = canon.replace(/ies$/, 'y').replace(/s$/, '')
  const plural = canon.endsWith('s') ? canon : canon + 's'

  if (resumeLower.includes(singular)) return true
  if (resumeLower.includes(plural)) return true

  const aliases = ALIASES_BY_CANON.get(canon)
  if (aliases) {
    for (const a of aliases) {
      if (resumeLower.includes(a)) return true
    }
  }

  const forward = (SYNONYM_MAP as Record<string, string>)[canon]
  if (forward !== undefined && resumeLower.includes(forward)) return true

  return false
}

/** Check if a keyword from the JD appears in the resume text */
export function keywordInText(keyword: string, text: string): boolean {
  return keywordMatchesResume(keyword, text.toLowerCase())
}

/** Extract structured keywords from a job description */
export function extractKeywordsFromJD(jdText: string): ExtractedKeywords {
  const tools: string[] = []
  const certifications: string[] = []
  const education: string[] = []
  const softSkills: string[] = []
  const seen = new Set<string>()

  function addUnique(arr: string[], value: string) {
    const norm = canonicalize(value)
    if (!seen.has(norm) && !STOP_WORDS.has(norm) && norm.length > 1) {
      seen.add(norm)
      arr.push(value.trim())
    }
  }

  // Extract tools
  for (const pattern of TECH_PATTERNS) {
    const matches = jdText.match(pattern) ?? []
    for (const m of matches) addUnique(tools, m)
  }

  // Extract certifications
  for (const pattern of CERT_PATTERNS) {
    const matches = jdText.match(pattern) ?? []
    for (const m of matches) addUnique(certifications, m)
  }

  // Extract education requirements
  for (const pattern of EDU_PATTERNS) {
    const matches = jdText.match(pattern) ?? []
    for (const m of matches) addUnique(education, m)
  }

  // Extract soft skills
  for (const pattern of SOFT_SKILL_PATTERNS) {
    const matches = jdText.match(pattern) ?? []
    for (const m of matches) addUnique(softSkills, m)
  }

  // Extract hard skills from bullet points (lines starting with • - * or numbers)
  const hardSkills: string[] = []
  const bullets = jdText.split('\n').filter(l => /^[\s]*[•\-\*\d\.]+\s/.test(l))
  for (const bullet of bullets) {
    const words = bullet
      .replace(/^[\s•\-\*\d\.]+/, '')
      .split(/[\s,;]+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()))
    for (const w of words) addUnique(hardSkills, w)
  }

  // Extract responsibilities (action verb phrases)
  const responsibilities: string[] = []
  const respPattern = /\b(design|develop|build|maintain|manage|analyze|implement|deploy|monitor|optimize|create|support|troubleshoot|collaborate|coordinate|lead|drive|deliver|architect|scale|migrate|integrate|automate|test|review|document|train|mentor)\b[^.!?\n]{10,60}/gi
  const respMatches = jdText.match(respPattern) ?? []
  for (const m of respMatches.slice(0, 10)) {
    addUnique(responsibilities, m.trim())
  }

  const allKeywords = [
    ...new Set([
      ...tools,
      ...certifications,
      ...hardSkills.filter(s => s.length > 2),
      ...softSkills,
    ].map(k => canonicalize(k)).filter(Boolean)),
  ]

  return {
    hardSkills: [...new Set(hardSkills)],
    softSkills: [...new Set(softSkills)],
    tools: [...new Set(tools)],
    certifications: [...new Set(certifications)],
    responsibilities: [...new Set(responsibilities)],
    education: [...new Set(education)],
    allKeywords,
  }
}

/** Weak / generic resume phrases to flag as overused or redundant */
const GENERIC_PHRASES = [
  /\bteam player\b/gi,
  /\bhard[-\s]?working\b/gi,
  /\bworks well with others\b/gi,
  /\bgo[-\s]?getter\b/gi,
  /\bthink(?:s)? outside the box\b/gi,
  /\bsynergy\b/gi,
  /\bresults[-\s]?oriented\b/gi,
  /\bdetail[-\s]?oriented team player\b/gi,
  /\bpassionate about excellence\b/gi,
]

/** Return distinct generic clichés found in resume text */
export function detectGenericPhrases(text: string): string[] {
  const found = new Set<string>()
  for (const re of GENERIC_PHRASES) {
    re.lastIndex = 0
    let m: RegExpExecArray | null
    const r = new RegExp(re.source, re.flags)
    while ((m = r.exec(text)) !== null) {
      found.add(m[0].toLowerCase().replace(/\s+/g, ' ').trim())
    }
  }
  return [...found]
}

/** Detect keyword stuffing on already-lowercased resume text (avoids a second full scan). */
export function detectKeywordStuffingLower(resumeLower: string, threshold = 4): string[] {
  const words = resumeLower.split(/\W+/).filter(w => w.length > 3)
  const freq: Record<string, number> = {}
  for (const w of words) {
    if (!STOP_WORDS.has(w)) {
      freq[w] = (freq[w] ?? 0) + 1
    }
  }
  return Object.entries(freq)
    .filter(([, count]) => count >= threshold)
    .map(([word]) => word)
}

/** Detect keyword stuffing: returns list of over-used keywords */
export function detectKeywordStuffing(text: string, threshold = 4): string[] {
  return detectKeywordStuffingLower(text.toLowerCase(), threshold)
}
