/// Cloudflare API Handler: /api/guestbook
/// - Enforces one signature per IP using SHA-256 hashed CF-Connecting-IP stored in D1 (UNIQUE).
/// - Applies in-worker per-IP rate limiting (6 POSTs / 10 minutes) returning 429 JSON.
/// - Sanitizes name/message (control chars & < > stripped) and never leaks internal errors.

import {
  JSON_HEADERS,
  checkRateLimit,
  hashClientIp,
  sanitizeText,
} from './_security';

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
       FROM guestbook
       ORDER BY created_at DESC, id DESC
       LIMIT 80`,
    ).all<GuestbookRow>();

    return new Response(JSON.stringify({ entries: results ?? [] }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Unable to load guestbook sheet right now.' }),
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

    const ipHash = await hashClientIp(context.request, 'paul-the-pundit-pinboard');
    const rate = checkRateLimit('guestbook', ipHash);
    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please try again in a few minutes.' }),
        {
          status: 429,
          headers: {
            ...JSON_HEADERS,
            'Retry-After': String(rate.retryAfterSec),
          },
        },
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

    const existing = await context.env.DB.prepare(
      `SELECT id FROM guestbook WHERE ip_hash = ? LIMIT 1`,
    )
      .bind(ipHash)
      .first<{ id: number }>();

    if (existing) {
      return new Response(
        JSON.stringify({ error: 'You already signed this sheet.' }),
        { status: 409, headers: JSON_HEADERS },
      );
    }

    const createdAt = new Date().toISOString();
    const insertResult = await context.env.DB.prepare(
      `INSERT INTO guestbook (name, message, ip_hash, created_at)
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
        JSON.stringify({ error: 'You already signed this sheet.' }),
        { status: 409, headers: JSON_HEADERS },
      );
    }
    return new Response(
      JSON.stringify({ error: 'Could not save signature. Please try again.' }),
      { status: 500, headers: JSON_HEADERS },
    );
  }
}
