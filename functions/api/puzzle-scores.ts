/// Cloudflare Pages Function: /api/puzzle-scores
/// Stores and returns each player's single fastest 4x4 Evidence Puzzle solve time sorted by solve_ms ASC.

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

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function sanitizeName(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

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

    let body: { name?: unknown; solve_ms?: unknown };
    try {
      body = (await context.request.json()) as { name?: unknown; solve_ms?: unknown };
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const name = sanitizeName(body.name);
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

    if (!Number.isInteger(solveMs) || solveMs <= 0 || solveMs > 3_600_000) {
      return new Response(
        JSON.stringify({ error: 'solve_ms must be a positive integer.' }),
        { status: 400, headers: JSON_HEADERS },
      );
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
