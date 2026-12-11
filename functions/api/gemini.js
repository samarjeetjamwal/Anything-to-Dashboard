// Cloudflare Pages Function: POST/GET /api/gemini
// Keeps GEMINI_API_KEY on the server. The browser never sees it.

const MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
  'gemini-flash-latest',
]);
const MAX_BYTES = 26 * 1024 * 1024; // Gemini inline limit is about 20 MB of data (base64 adds ~33%)

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

// Lets the page ask "is AI available?" without revealing anything about the key.
export async function onRequestGet({ env }) {
  return json({ ready: Boolean(env.GEMINI_API_KEY) });
}

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return json({ error: { message: 'Server key is not configured' } }, 500);

  // Only pages served from this same site (or origins you list) may use the proxy.
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  const extra = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || ![url.origin, ...extra].includes(origin)) {
    return json({ error: { message: 'Origin not allowed' } }, 403);
  }

  const model = url.searchParams.get('model');
  if (!MODELS.has(model)) return json({ error: { message: 'Model not allowed' } }, 400);

  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > MAX_BYTES) return json({ error: { message: 'Request too large' } }, 413);

  // The body is streamed straight through, so large files cost almost no CPU time.
  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: request.body,
    }
  );

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

// Anything else (PUT, DELETE...) is refused.
export async function onRequest() {
  return json({ error: { message: 'Method not allowed' } }, 405);
}
