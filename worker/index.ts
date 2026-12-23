/// Cloudflare Worker entry for Workers Static Assets + D1 API routes.
/// Routes /api/guestbook and /api/puzzle-scores to the existing handlers in functions/api/,
/// and falls back to env.ASSETS.fetch(request) for everything else.

import {
  onRequestGet as getGuestbook,
  onRequestPost as postGuestbook,
} from '../functions/api/guestbook';
import {
  onRequestGet as getPuzzleScores,
  onRequestPost as postPuzzleScores,
} from '../functions/api/puzzle-scores';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = unknown>(): Promise<{ results: T[] }>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<{ meta: { last_row_id?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(input: Request | string | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
}

const METHOD_NOT_ALLOWED_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function methodNotAllowed(allow: string): Response {
  return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
    status: 405,
    headers: {
      ...METHOD_NOT_ALLOWED_HEADERS,
      Allow: allow,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    if (pathname === '/api/guestbook') {
      if (method === 'GET') return getGuestbook({ request, env });
      if (method === 'POST') return postGuestbook({ request, env });
      return methodNotAllowed('GET, POST');
    }

    if (pathname === '/api/puzzle-scores') {
      if (method === 'GET') return getPuzzleScores({ request, env });
      if (method === 'POST') return postPuzzleScores({ request, env });
      return methodNotAllowed('GET, POST');
    }

    return env.ASSETS.fetch(request);
  },
};
