import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const WINDOW = '1 h'
const MAX = 20

let ratelimit: Ratelimit | null = null

function getRatelimit(): Ratelimit | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null
  }
  if (!ratelimit) {
    const redis = Redis.fromEnv()
    ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX, WINDOW),
      prefix: 'atselite:ratelimit:analyze',
      analytics: false,
    })
  }
  return ratelimit
}

/** Returns false if rate limited (only when Upstash is configured). */
export async function checkAnalyzeRateLimit(identifier: string): Promise<{
  allowed: boolean
  limit: number
  remaining: number
  reset: number
}> {
  const limiter = getRatelimit()
  if (!limiter) {
    return { allowed: true, limit: MAX, remaining: MAX, reset: Date.now() + 3600_000 }
  }
  const result = await limiter.limit(identifier)
  const reset =
    typeof result.reset === 'number' ? result.reset : new Date(result.reset).getTime()
  return {
    allowed: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset,
  }
}

export function clientIdentifier(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) {
    return fwd.split(',')[0]?.trim() || 'unknown'
  }
  const real = request.headers.get('x-real-ip')
  if (real) return real.trim()
  return 'local'
}
