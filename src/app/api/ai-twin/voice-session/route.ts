import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestCounts = new Map<string, { count: number; resetAt: number }>();
const maxTextLength = 6000;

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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return jsonError('Voice is not connected yet. Please try again later.', 503);
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return jsonError('A valid voice request is required.', 415);
  }

  let text: string;
  try {
    const body: unknown = await request.json();
    text = body && typeof body === 'object' && 'text' in body && typeof body.text === 'string' ? body.text.trim() : '';
  } catch {
    return jsonError('A valid voice request is required.', 400);
  }
  if (!text || text.length > maxTextLength) {
    return jsonError(`Please provide text with no more than ${maxTextLength} characters.`, 400);
  }

  try {
    const model = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } },
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(45_000),
    });
    if (!upstream.ok) {
      const status = upstream.status === 401 || upstream.status === 403 ? 503 : upstream.status === 429 ? 429 : 502;
      return jsonError(status === 429 ? 'Voice is busy. Please try again shortly.' : 'Voice could not start. Please try again.', status);
    }
    const result: unknown = await upstream.json();
    const audio = result && typeof result === 'object' && 'candidates' in result && Array.isArray(result.candidates)
      ? result.candidates.flatMap((candidate) => candidate && typeof candidate === 'object' && 'content' in candidate && candidate.content && typeof candidate.content === 'object' && 'parts' in candidate.content && Array.isArray(candidate.content.parts) ? candidate.content.parts : []).find((part) => part && typeof part === 'object' && 'inlineData' in part && part.inlineData && typeof part.inlineData === 'object' && 'data' in part.inlineData && typeof part.inlineData.data === 'string')
      : undefined;
    if (!audio || !('inlineData' in audio) || !audio.inlineData || typeof audio.inlineData !== 'object' || !('data' in audio.inlineData) || typeof audio.inlineData.data !== 'string') {
      return jsonError('Voice could not be generated. Please try again.', 502);
    }
    const audioBytes = Buffer.from(audio.inlineData.data, 'base64');
    if (!audioBytes.length) return jsonError('Voice could not be generated. Please try again.', 502);
    const mimeType = 'mimeType' in audio.inlineData && typeof audio.inlineData.mimeType === 'string' ? audio.inlineData.mimeType : 'audio/wav';
    return new Response(audioBytes, {
      headers: { 'Content-Type': mimeType, 'Cache-Control': 'no-store' },
    });
  } catch {
    return jsonError('Voice could not start. Please try again.', 502);
  }
}
