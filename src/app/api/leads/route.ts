import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit, ipOf } from '@/lib/ratelimit';
import { verifyCaptcha } from '@/lib/captcha';
import { createLead } from '@/lib/leads';

const Schema = z.object({
  name: z.string().trim().min(2, 'Please enter the patient’s name').max(80),
  mobile: z.string().trim().regex(/^[+0-9 ]{10,15}$/, 'Please enter a valid mobile number'),
  email: z.string().email().max(120).optional().or(z.literal('')),
  age: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(0).max(120).optional()),
  speciality: z.string().max(120).optional(),
  preferred_doctor: z.string().max(80).optional(),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  preferred_session: z.string().max(60).optional(),
  message: z.string().max(600).optional(),
  insurer: z.string().max(80).optional(),
  policy_type: z.string().max(80).optional(),
  kind: z.enum(['appointment', 'insurance']).default('appointment'),
  channel: z.enum(['form', 'website_chat', 'voice_assistant']).default('form'),
  consent_contact: z.literal(true, { message: 'Please agree to be contacted about your enquiry' }),
  consent_marketing: z.boolean().default(false),
  page: z.string().max(200).optional(),
  attribution: z.object({ source: z.string().max(40), landing: z.string().max(200), referrer: z.string().max(300), utm: z.record(z.string(), z.string()).optional() }).partial().optional(),
  company: z.string().max(0).optional(), // honeypot
  captcha: z.string().optional(),
});

export async function POST(req: Request) {
  const ip = ipOf(req);
  if (!rateLimit(`lead:${ip}`, 5, 10 * 60_000)) return NextResponse.json({ error: 'Too many requests. Please call the hospital.' }, { status: 429 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  const p = Schema.safeParse(body);
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || 'Please check the form' }, { status: 400 });
  const d = p.data;
  if (d.company) return NextResponse.json({ ref: 'OK', stored: true }); // silently drop bots
  if (!(await verifyCaptcha(d.captcha, ip))) return NextResponse.json({ error: 'Verification failed' }, { status: 400 });

  const source = d.channel !== 'form' ? d.channel : d.attribution?.source || 'direct';
  try {
    const r = await createLead({
      kind: d.kind, channel: d.channel, name: d.name, mobile: d.mobile, email: d.email || null,
      age: d.age ?? null, speciality: d.speciality || null, preferred_doctor: d.preferred_doctor || null,
      preferred_date: d.preferred_date || null, preferred_session: d.preferred_session || null, message: d.message || null,
      insurer: d.insurer || null, policy_type: d.policy_type || null, source,
      landing_page: d.attribution?.landing || null, submit_page: d.page || null, referrer_url: d.attribution?.referrer || null, utm: d.attribution?.utm || {},
      consent_contact: true, consent_marketing: d.consent_marketing,
    });
    return NextResponse.json({ ref: r.ref, stored: r.stored });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
