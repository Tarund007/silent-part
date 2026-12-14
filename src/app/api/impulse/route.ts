import { NextRequest, NextResponse } from 'next/server';
import { getPromptById, getReflexStamp } from '@/lib/prompts';
import { sanitizeConfession } from '@/lib/sanitize';
import {
  getPoolStats,
  getRandomStrangerForPrompt,
  incrementChickenedOut,
  incrementVisitors,
  saveConfessionAndGetTrade,
} from '@/lib/redis';

export async function GET(req: NextRequest) {
  const promptId = req.nextUrl.searchParams.get('promptId');
  const isVisit = req.nextUrl.searchParams.get('visit') === '1';
  const stats = isVisit ? await incrementVisitors() : await getPoolStats();

  if (promptId && getPromptById(promptId)) {
    const strangerTrade = await getRandomStrangerForPrompt(promptId);
    return NextResponse.json({ stats, strangerTrade }, { status: 200 });
  }

  return NextResponse.json({ stats }, { status: 200 });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  if (payload.action === 'chicken_out') {
    const stats = await incrementChickenedOut();
    return NextResponse.json({ ok: true, stats }, { status: 200 });
  }

  const promptId = typeof payload.promptId === 'string' ? payload.promptId : '';
  const rawText = typeof payload.text === 'string' ? payload.text : '';
  const elapsedRaw = typeof payload.elapsedSeconds === 'number' ? payload.elapsedSeconds : 5.0;
  const overthought = Boolean(payload.overthought);

  const prompt = getPromptById(promptId);
  if (!prompt) {
    return NextResponse.json({ error: 'Unknown promptId.' }, { status: 400 });
  }

  const sanitized = sanitizeConfession(rawText);
  if (!sanitized.ok) {
    return NextResponse.json(
      { error: sanitized.reason ?? 'Invalid confession text.' },
      { status: 400 }
    );
  }

  const elapsedSeconds = Math.max(0.05, Math.min(99.99, Number(elapsedRaw.toFixed(2))));
  const stamp = getReflexStamp(elapsedSeconds, overthought);

  const { stats, strangerTrade } = await saveConfessionAndGetTrade({
    promptId,
    text: sanitized.text,
    elapsedSeconds,
    stamp,
    timestamp: Date.now(),
  });

  return NextResponse.json(
    {
      ok: true,
      stats,
      entry: {
        promptId,
        text: sanitized.text,
        elapsedSeconds,
        stamp,
      },
      strangerTrade,
    },
    { status: 200 }
  );
}
