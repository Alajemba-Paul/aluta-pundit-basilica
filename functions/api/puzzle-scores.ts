/// Cloudflare API Handler: /api/puzzle-scores
/// - Stores and returns each player's single fastest 4x4 Evidence Puzzle solve time.
/// - Applies in-worker per-IP rate limiting (6 POSTs / 10 minutes) returning 429 JSON.
/// - Lightweight anti-abuse: enforces minimum plausible solve time (8s) and validates
///   optional client-reported started_at timestamp against server clock.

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

interface PuzzleScoreRow {
  id: number;
  name: string;
  solve_ms: number;
  created_at: string;
}

const MIN_SOLVE_MS = 8_000;
const MAX_SOLVE_MS = 3_600_000;
const CLOCK_SKEW_MS = 5_000;

export async function onRequestGet(context: EventContext<Env>): Promise<Response> {
  try {
    if (!context.env?.DB) {
      return new Response(
        JSON.stringify({ error: 'D1 database binding "DB" is not configured yet.' }),
        { status: 503, headers: JSON_HEADERS },
      );
    }

    // Use a simple SQLite-safe query and deduplicate case-insensitively in JS
    // so only each player's fastest solve is returned.
    const { results } = await context.env.DB.prepare(
      `SELECT id, name, solve_ms, created_at
       FROM puzzle_scores
       ORDER BY solve_ms ASC, created_at ASC, id ASC
       LIMIT 200`,
    ).all<PuzzleScoreRow>();

    const bestByName = new Map<string, PuzzleScoreRow>();
    for (const row of results ?? []) {
      const key = row.name.trim().toLowerCase();
      if (!bestByName.has(key)) {
        bestByName.set(key, row);
      }
    }

    const scores = Array.from(bestByName.values()).slice(0, 25);

    return new Response(JSON.stringify({ scores }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Unable to load puzzle leaderboard right now.' }),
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

    const ipHash = await hashClientIp(context.request, 'paul-the-pundit-puzzle');
    const rate = checkRateLimit('puzzle-scores', ipHash);
    if (!rate.allowed) {
      return new Response(
        JSON.stringify({ error: 'Too many submissions. Please try again in a few minutes.' }),
        {
          status: 429,
          headers: {
            ...JSON_HEADERS,
            'Retry-After': String(rate.retryAfterSec),
          },
        },
      );
    }

    let body: { name?: unknown; solve_ms?: unknown; started_at?: unknown };
    try {
      body = (await context.request.json()) as {
        name?: unknown;
        solve_ms?: unknown;
        started_at?: unknown;
      };
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const name = sanitizeText(body.name, 40);
    const solveMs =
      typeof body.solve_ms === 'number' && Number.isFinite(body.solve_ms)
        ? Math.floor(body.solve_ms)
        : NaN;

    if (!name) {
      return new Response(
        JSON.stringify({ error: 'Please enter your name (1–40 characters).' }),
        { status: 400, headers: JSON_HEADERS },
      );
    }

    if (!Number.isInteger(solveMs) || solveMs <= 0 || solveMs > MAX_SOLVE_MS) {
      return new Response(
        JSON.stringify({ error: 'solve_ms must be a valid positive integer.' }),
        { status: 400, headers: JSON_HEADERS },
      );
    }

    if (solveMs < MIN_SOLVE_MS) {
      return new Response(
        JSON.stringify({ error: 'Solve time is below the minimum plausible limit (8.0s).' }),
        { status: 400, headers: JSON_HEADERS },
      );
    }

    // Optional lightweight timestamp check to raise the bar against instant automated POSTs.
    if (body.started_at !== undefined) {
      const startedAt =
        typeof body.started_at === 'number' && Number.isFinite(body.started_at)
          ? Math.floor(body.started_at)
          : NaN;
      const now = Date.now();
      if (
        !Number.isInteger(startedAt) ||
        startedAt <= 0 ||
        startedAt > now + CLOCK_SKEW_MS ||
        now - startedAt < solveMs - CLOCK_SKEW_MS
      ) {
        return new Response(
          JSON.stringify({ error: 'Invalid solve timing metadata.' }),
          { status: 400, headers: JSON_HEADERS },
        );
      }
    }

    const existing = await context.env.DB.prepare(
      `SELECT id, name, solve_ms, created_at
       FROM puzzle_scores
       WHERE LOWER(TRIM(name)) = LOWER(?)
       ORDER BY solve_ms ASC, created_at ASC, id ASC
       LIMIT 1`,
    )
      .bind(name)
      .first<PuzzleScoreRow>();

    const createdAt = new Date().toISOString();

    if (existing) {
      if (solveMs < existing.solve_ms) {
        await context.env.DB.prepare(
          `UPDATE puzzle_scores
           SET name = ?, solve_ms = ?, created_at = ?
           WHERE id = ?`,
        )
          .bind(name, solveMs, createdAt, existing.id)
          .run();

        const updated: PuzzleScoreRow = {
          id: existing.id,
          name,
          solve_ms: solveMs,
          created_at: createdAt,
        };
        return new Response(JSON.stringify({ score: updated, personal_best: true }), {
          status: 200,
          headers: JSON_HEADERS,
        });
      }

      // Existing solve is already faster or equal — keep it.
      return new Response(JSON.stringify({ score: existing, personal_best: false }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    const result = await context.env.DB.prepare(
      `INSERT INTO puzzle_scores (name, solve_ms, created_at)
       VALUES (?, ?, ?)`,
    )
      .bind(name, solveMs, createdAt)
      .run();

    const score: PuzzleScoreRow = {
      id: result.meta.last_row_id ?? Date.now(),
      name,
      solve_ms: solveMs,
      created_at: createdAt,
    };

    return new Response(JSON.stringify({ score, personal_best: true }), {
      status: 201,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Could not save solve time.' }),
      { status: 500, headers: JSON_HEADERS },
    );
  }
}
