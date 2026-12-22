/// Cloudflare Pages Function: /api/guestbook
/// Enforces one signature per IP using SHA-256 hashed CF-Connecting-IP stored in D1.

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = unknown>(): Promise<{ results: T[] }>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<{ meta: { last_row_id?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB: D1Database;
}

interface EventContext<E> {
  request: Request;
  env: E;
}

interface GuestbookRow {
  id: number;
  name: string;
  message: string;
  created_at: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

async function sha256Hex(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function extractClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp && cfIp.trim()) return cfIp.trim();
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'local-dev-ip';
}

export async function onRequestGet(context: EventContext<Env>): Promise<Response> {
  try {
    if (!context.env?.DB) {
      return new Response(
        JSON.stringify({ error: 'D1 database binding "DB" is not configured yet.' }),
        { status: 503, headers: JSON_HEADERS },
      );
    }

    const { results } = await context.env.DB.prepare(
      `SELECT id, name, message, created_at
       FROM guestbook_entries
       ORDER BY created_at DESC, id DESC
       LIMIT 60`,
    ).all<GuestbookRow>();

    return new Response(JSON.stringify({ entries: results ?? [] }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Unable to load visitor wall inscriptions right now.' }),
      { status: 500, headers: JSON_HEADERS },
    );
  }
}

export async function onRequestPost(context: EventContext<Env>): Promise<Response> {
  try {
    if (!context.env?.DB) {
      return new Response(
        JSON.stringify({ error: 'D1 database binding "DB" is not configured yet.' }),
        { status: 503, headers: JSON_HEADERS },
      );
    }

    let body: { name?: unknown; message?: unknown };
    try {
      body = (await context.request.json()) as { name?: unknown; message?: unknown };
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const name = sanitizeText(body.name, 40);
    const message = sanitizeText(body.message, 140);

    if (!name) {
      return new Response(JSON.stringify({ error: 'Please enter your name (1–40 characters).' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    // Privacy-safe one-way SHA-256 hash — raw IPs are never stored or returned
    const ip = extractClientIp(context.request);
    const ipHash = await sha256Hex(`paul-the-pundit-basilica::${ip}`);

    const existing = await context.env.DB.prepare(
      `SELECT id FROM guestbook_entries WHERE ip_hash = ? LIMIT 1`,
    )
      .bind(ipHash)
      .first<{ id: number }>();

    if (existing) {
      return new Response(
        JSON.stringify({ error: 'Your mark is already inscribed on the wall.' }),
        { status: 409, headers: JSON_HEADERS },
      );
    }

    const createdAt = new Date().toISOString();
    const insertResult = await context.env.DB.prepare(
      `INSERT INTO guestbook_entries (name, message, ip_hash, created_at)
       VALUES (?, ?, ?, ?)`,
    )
      .bind(name, message, ipHash, createdAt)
      .run();

    const entry: GuestbookRow = {
      id: insertResult.meta.last_row_id ?? Date.now(),
      name,
      message,
      created_at: createdAt,
    };

    return new Response(JSON.stringify({ entry }), {
      status: 201,
      headers: JSON_HEADERS,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('UNIQUE')) {
      return new Response(
        JSON.stringify({ error: 'Your mark is already inscribed on the wall.' }),
        { status: 409, headers: JSON_HEADERS },
      );
    }
    return new Response(
      JSON.stringify({ error: 'Could not inscribe your mark. Please try again.' }),
      { status: 500, headers: JSON_HEADERS },
    );
  }
}
