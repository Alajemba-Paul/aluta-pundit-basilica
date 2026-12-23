/// Shared security helpers for Cloudflare Workers Static Assets & API routes.
/// Provides origin/CORS allowlisting, SHA-256 IP hashing, text sanitization,
/// bounded in-worker rate limiting, and Content-Security-Policy headers.

export const ALLOWED_ORIGINS = new Set<string>([
  'https://portfolio.paulthepundit.workers.dev',
  'https://paulthepundit.xyz',
  'https://www.paulthepundit.xyz',
]);

export const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    // Allow gstatic only for the optional Draco decoder referenced by WireframeObject
    "connect-src 'self' https://www.gstatic.com https://cloudflareinsights.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get('Origin');
  // No Origin header means a same-origin navigation or non-browser request.
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    return origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

/**
 * Returns CORS headers only when the request Origin matches the production allowlist
 * (or exact same-origin). Unexpected origins receive no Access-Control-Allow-Origin header.
 */
export function getCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  const base: Record<string, string> = { Vary: 'Origin' };
  if (!origin || !isOriginAllowed(request)) {
    return base;
  }
  return {
    ...base,
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
  };
}

export function withHeaders(
  response: Response,
  extraHeaders: Record<string, string>,
): Response {
  const merged = new Headers(response.headers);
  for (const [key, value] of Object.entries(extraHeaders)) {
    if (key.toLowerCase() === 'vary') {
      const current = merged.get('Vary');
      if (!current) {
        merged.set('Vary', value);
      } else if (!current.toLowerCase().includes(value.toLowerCase())) {
        merged.set('Vary', `${current}, ${value}`);
      }
    } else {
      merged.set(key, value);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: merged,
  });
}

export function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export async function sha256Hex(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function extractClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp && cfIp.trim()) return cfIp.trim();
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'local-dev-ip';
}

export async function hashClientIp(request: Request, namespace: string): Promise<string> {
  const ip = extractClientIp(request);
  return sha256Hex(`${namespace}::${ip}`);
}

// Per-isolate in-worker rate limiter (bounded Map, hashed IP keys only).
// Note: Cloudflare Workers isolates are ephemeral/distributed across PoPs,
// so this raises the bar immediately with zero extra bindings. For globally
// consistent enforcement under heavy traffic, layer a Cloudflare Rate Limiting
// rule or a KV/Durable Object counter in front of these endpoints.
interface RateBucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 2048;
const rateBuckets = new Map<string, RateBucket>();

export const DEFAULT_RATE_LIMIT = 6;
export const DEFAULT_RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function checkRateLimit(
  endpoint: string,
  ipHash: string,
  limit = DEFAULT_RATE_LIMIT,
  windowMs = DEFAULT_RATE_WINDOW_MS,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const key = `${endpoint}:${ipHash}`;

  // Opportunistically prune expired buckets if memory grows
  if (rateBuckets.size >= MAX_BUCKETS) {
    for (const [bucketKey, bucket] of rateBuckets) {
      if (bucket.resetAt <= now) {
        rateBuckets.delete(bucketKey);
      }
    }
    if (rateBuckets.size >= MAX_BUCKETS) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey) rateBuckets.delete(oldestKey);
    }
  }

  const current = rateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: Math.ceil(windowMs / 1000) };
  }

  if (current.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return {
    allowed: true,
    retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}
