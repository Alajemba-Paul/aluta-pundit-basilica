/// Cloudflare Worker entry for Workers Static Assets + D1 API routes.
/// Routes /api/guestbook and /api/puzzle-scores to functions/api/, applies
/// production-only CORS allowlisting + OPTIONS preflight handling, and attaches
/// Content-Security-Policy & standard security headers to every response.

import {
  onRequestGet as getGuestbook,
  onRequestPost as postGuestbook,
} from '../functions/api/guestbook';
import {
  onRequestGet as getPuzzleScores,
  onRequestPost as postPuzzleScores,
} from '../functions/api/puzzle-scores';
import {
  JSON_HEADERS,
  SECURITY_HEADERS,
  getCorsHeaders,
  isOriginAllowed,
  withHeaders,
} from '../functions/api/_security';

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

function methodNotAllowed(allow: string, extraHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
    status: 405,
    headers: {
      ...JSON_HEADERS,
      ...extraHeaders,
      Allow: allow,
    },
  });
}

function forbiddenOrigin(): Response {
  return new Response(JSON.stringify({ error: 'Origin not allowed.' }), {
    status: 403,
    headers: {
      ...JSON_HEADERS,
      Vary: 'Origin',
    },
  });
}

async function handleApiRoute(
  request: Request,
  env: Env,
  getHandler: (ctx: { request: Request; env: Env }) => Promise<Response>,
  postHandler: (ctx: { request: Request; env: Env }) => Promise<Response>,
): Promise<Response> {
  const method = request.method.toUpperCase();
  const originOk = isOriginAllowed(request);
  const corsHeaders = getCorsHeaders(request);

  if (method === 'OPTIONS') {
    if (!originOk) return forbiddenOrigin();
    return new Response(null, { status: 204, headers: { ...corsHeaders, ...SECURITY_HEADERS } });
  }

  if (method === 'POST' && !originOk) {
    return withHeaders(forbiddenOrigin(), SECURITY_HEADERS);
  }

  let response: Response;
  if (method === 'GET') {
    response = await getHandler({ request, env });
  } else if (method === 'POST') {
    response = await postHandler({ request, env });
  } else {
    response = methodNotAllowed('GET, POST, OPTIONS', corsHeaders);
  }

  // Only emit Access-Control-Allow-Origin for allowlisted origins; always include Vary: Origin.
  return withHeaders(response, { ...corsHeaders, ...SECURITY_HEADERS });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/guestbook') {
      return handleApiRoute(request, env, getGuestbook, postGuestbook);
    }

    if (pathname === '/api/puzzle-scores') {
      return handleApiRoute(request, env, getPuzzleScores, postPuzzleScores);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    return withHeaders(assetResponse, SECURITY_HEADERS);
  },
};
