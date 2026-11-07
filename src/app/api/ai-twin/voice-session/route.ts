import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestCounts = new Map<string, { count: number; resetAt: number }>();
const maxSdpLength = 64 * 1024;

function jsonError(error: string, status: number) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function allowedByRateLimit(ip: string) {
  const now = Date.now();
  const entry = requestCounts.get(ip);
  if (!entry || now >= entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 8) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allowedByRateLimit(ip)) return jsonError('Voice is busy. Please wait a minute and try again.', 429);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return jsonError('Voice is not connected yet. Please try again later.', 503);
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/sdp')) {
    return jsonError('A valid voice session request is required.', 415);
  }

  let sdp: string;
  try {
    sdp = await request.text();
  } catch {
    return jsonError('A valid voice session request is required.', 400);
  }
  if (!sdp.trim() || sdp.length > maxSdpLength || !sdp.startsWith('v=')) {
    return jsonError('A valid voice session request is required.', 400);
  }

  const form = new FormData();
  form.set('sdp', sdp);
  form.set('session', JSON.stringify({
    type: 'realtime',
    model: 'gpt-realtime-2.1',
    instructions: 'You are the portfolio AI Twin voice. When the visitor asks you to speak supplied text, read it verbatim in a natural, clear voice. Do not add, remove, summarize, or answer the text. Match the language of the supplied text.',
    audio: { output: { voice: 'marin' } },
  }));

  try {
    const upstream = await fetch('https://api.openai.com/v1/realtime/calls', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
    });
    const answer = await upstream.text();
    if (!upstream.ok) {
      const status = upstream.status === 401 || upstream.status === 403 ? 503 : upstream.status === 429 ? 429 : 502;
      return jsonError(status === 429 ? 'Voice is busy. Please try again shortly.' : 'Voice could not start. Please try again.', status);
    }
    return new Response(answer, {
      headers: { 'Content-Type': 'application/sdp', 'Cache-Control': 'no-store' },
    });
  } catch {
    return jsonError('Voice could not start. Please try again.', 502);
  }
}
