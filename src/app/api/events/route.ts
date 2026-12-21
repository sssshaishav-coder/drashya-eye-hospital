import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { rateLimit, ipOf } from '@/lib/ratelimit';

const ALLOWED = new Set(['call_click', 'whatsapp_click', 'book_click', 'assistant_open', 'form_submit', 'voice_used', 'directions_click']);

export async function POST(req: Request) {
  if (!rateLimit(`ev:${ipOf(req)}`, 60, 60_000)) return new NextResponse(null, { status: 204 });
  try {
    const { event, path, source, data } = await req.json();
    if (!ALLOWED.has(event)) return new NextResponse(null, { status: 204 });
    const c = db();
    if (c) await c.from('site_events').insert({ event, path: String(path || '').slice(0, 200), source: String(source || '').slice(0, 40), data: data || {} });
  } catch { /* ignore */ }
  return new NextResponse(null, { status: 204 });
}
