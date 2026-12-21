import { NextResponse } from 'next/server';
import { z } from 'zod';
import { answer, isUrgent } from '@/lib/assistant';
import { rateLimit, ipOf } from '@/lib/ratelimit';
import { db } from '@/lib/supabase';

const Schema = z.object({
  lang: z.enum(['en', 'hi', 'gu']).default('en'),
  page: z.string().max(200).optional(),
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(1500) })).min(1).max(12),
});

export async function POST(req: Request) {
  if (!rateLimit(`ai:${ipOf(req)}`, 20, 60_000)) return NextResponse.json({ reply: 'You are sending messages quickly — please wait a moment, or call the hospital.' }, { status: 429 });
  const p = Schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const msgs = p.data.messages[0].role === 'assistant' ? p.data.messages.slice(1) : p.data.messages;
  if (!msgs.length) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const r = await answer(msgs, p.data.lang);
  // Anonymous usage stats only — message text is not stored.
  const c = db();
  if (c) await c.from('chat_sessions').insert({ language: p.data.lang, page: p.data.page, turns: msgs.length, urgent_flag: isUrgent(msgs[msgs.length - 1].content) });
  return NextResponse.json(r);
}
