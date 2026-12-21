import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { db } from '@/lib/supabase';
import { createLead } from '@/lib/leads';
import { site } from '@/lib/site';
import { isUrgent } from '@/lib/assistant';
import { logAutomation } from '@/lib/notify';

/** Meta webhook verification. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get('hub.mode') === 'subscribe' && u.searchParams.get('hub.verify_token') === process.env.WHATSAPP_VERIFY_TOKEN)
    return new NextResponse(u.searchParams.get('hub.challenge'), { status: 200 });
  return new NextResponse('Forbidden', { status: 403 });
}

async function reply(to: string, body: string) {
  const token = process.env.WHATSAPP_TOKEN, id = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !id) return;
  // Free-form text is allowed only inside the 24-hour customer-service window opened by the patient's message.
  await fetch(`https://graph.facebook.com/v21.0/${id}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body } }),
  });
}

const MENU = `Thank you for messaging ${site.name}. 🙏\n\nReply with:\n1 – Book an appointment\n2 – OPD timings\n3 – Location\n4 – Insurance / cashless\n5 – Speak to our team\n\nFor an eye EMERGENCY call ${site.phone} (24×7).`;

export async function POST(req: Request) {
  const raw = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (secret) {
    const sig = req.headers.get('x-hub-signature-256') || '';
    const exp = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
    if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return new NextResponse('Bad signature', { status: 401 });
  }
  const body = JSON.parse(raw || '{}');
  const value = body?.entry?.[0]?.changes?.[0]?.value;
  const msg = value?.messages?.[0];
  if (!msg) return NextResponse.json({ ok: true }); // status callbacks etc.
  const from: string = msg.from;
  const name: string = value?.contacts?.[0]?.profile?.name || 'WhatsApp user';
  const text: string = (msg.text?.body || msg.button?.text || '').trim();
  const c = db();

  if (/^stop$/i.test(text)) {
    if (c) await c.from('leads').update({ consent_marketing: false }).eq('mobile', from);
    await reply(from, 'You have been unsubscribed from reminders and tips. You can still message us any time.');
    return NextResponse.json({ ok: true });
  }
  if (isUrgent(text)) { await reply(from, `This may be an eye emergency. Please CALL ${site.phone} now (24×7) or go to the nearest emergency department. For a chemical splash, rinse with clean running water for 15–20 minutes first.`); }

  // Find an open lead from this number in the last 14 days, else create one.
  let leadId: string | null = null;
  if (c) {
    const since = new Date(Date.now() - 14 * 864e5).toISOString();
    const { data } = await c.from('leads').select('id').eq('mobile', from).gte('created_at', since).not('status', 'in', '(closed,treatment_completed)').order('created_at', { ascending: false }).limit(1).maybeSingle();
    leadId = data?.id ?? null;
  }
  if (!leadId) {
    // A patient-initiated WhatsApp message is consent to reply about their enquiry (not to marketing).
    const page = (text.match(/enquire about (.+?) at Drashya/i) || [])[1];
    const r = await createLead({ kind: 'appointment', channel: 'whatsapp', source: 'whatsapp', name, mobile: from, speciality: page || null, message: text.slice(0, 600), consent_contact: true, consent_marketing: false });
    leadId = (r as { id?: string }).id ?? null;
    await reply(from, MENU);
  } else if (c) {
    await c.from('lead_activities').insert({ lead_id: leadId, type: 'whatsapp', detail: { inbound: text.slice(0, 600) } });
    const map: Record<string, string> = {
      '1': `Please share the patient's name, the reason for visit and a preferred day. Our reception will confirm a time. You can also book at ${site.url}/book-appointment`,
      '2': `OPD: ${site.hours.opd}. ${site.hours.emergency}.`,
      '3': `${site.address.full} (1st floor, beside SBI).\nMap: ${site.address.mapsUrl}`,
      '4': 'We are a V.M.C.-approved hospital (cashless for eligible VMC employees). For other insurance/TPA please share your insurer name and proposed treatment; approval depends on your insurer and policy.',
      '5': 'Thank you — a member of our team will reply here shortly during OPD hours.',
    };
    if (map[text]) await reply(from, map[text]);
    if (text === '5') await c.from('tasks').insert({ lead_id: leadId, title: 'WhatsApp: patient asked to speak to a person', due_at: new Date().toISOString() });
  }
  await logAutomation('wa_inbound', 'success', { lead: leadId });
  return NextResponse.json({ ok: true });
}
