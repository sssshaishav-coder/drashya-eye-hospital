import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/supabase';
import { rateLimit, ipOf } from '@/lib/ratelimit';
import { makeRef, normMobile, createLead } from '@/lib/leads';
import { emailReception, fireWebhook, logAutomation } from '@/lib/notify';

const Schema = z.object({
  doctor_name: z.string().trim().min(2).max(80), doctor_qualification: z.string().max(80).optional(),
  clinic_name: z.string().trim().min(2).max(120), doctor_mobile: z.string().regex(/^[+0-9 ]{10,15}$/, 'Please enter a valid doctor mobile number'),
  doctor_email: z.string().email().max(120).optional().or(z.literal('')), doctor_reg_no: z.string().max(40).optional(),
  patient_name: z.string().trim().min(2).max(80), patient_mobile: z.string().regex(/^[+0-9 ]{10,15}$/, 'Please enter a valid patient mobile number'),
  patient_age: z.preprocess((v) => (v === '' || v == null ? undefined : v), z.coerce.number().int().min(0).max(120).optional()),
  category: z.string().max(60), urgency: z.enum(['routine', 'soon', 'urgent']), preferred_consultation: z.string().max(80).optional(),
  notes: z.string().max(1000).optional(),
  consent_patient: z.literal('on', { message: 'Patient consent to referral is required' }),
  consent_reports: z.string().optional(), consent_feedback: z.string().optional(),
  company: z.string().max(0).optional(),
});
const MIME = new Set(['application/pdf', 'image/jpeg', 'image/png']);

export async function POST(req: Request) {
  if (!rateLimit(`ref:${ipOf(req)}`, 5, 10 * 60_000)) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const obj: Record<string, unknown> = {};
  fd.forEach((v, k) => { if (typeof v === 'string') obj[k] = v; });
  const p = Schema.safeParse(obj);
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || 'Please check the form' }, { status: 400 });
  const d = p.data;
  if (d.company) return NextResponse.json({ code: 'OK' });
  const file = fd.get('report');
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile && (!MIME.has(file.type) || file.size > 5 * 1024 * 1024)) return NextResponse.json({ error: 'Reports must be PDF, JPG or PNG under 5 MB' }, { status: 400 });
  if (hasFile && d.consent_reports !== 'on') return NextResponse.json({ error: 'Patient consent is required to upload reports' }, { status: 400 });

  const code = makeRef('REF');
  const c = db();
  if (!c) {
    await emailReception(`New referral ${code} (DB pending) — ${d.category}`, `<p>Referral from ${d.doctor_name} (${d.clinic_name}) for ${d.category}, urgency ${d.urgency}. Patient mobile ending ${d.patient_mobile.slice(-4)}.</p>`);
    return NextResponse.json({ code, stored: false });
  }
  const { data: refr, error: e1 } = await c.from('referrers').upsert({ name: d.doctor_name, qualification: d.doctor_qualification, clinic_name: d.clinic_name, mobile: normMobile(d.doctor_mobile), email: d.doctor_email || null, reg_no: d.doctor_reg_no || null }, { onConflict: 'mobile' }).select('id').single();
  if (e1) return NextResponse.json({ error: 'Could not save referral' }, { status: 500 });

  const lead = await createLead({ kind: 'appointment', channel: 'form', name: d.patient_name, mobile: d.patient_mobile, age: d.patient_age ?? null, speciality: d.category, source: 'doctor_referral', consent_contact: true, consent_marketing: false, notes: `Referred by ${d.doctor_name}, ${d.clinic_name}. Ref ${code}.` });
  const { data: refl, error: e2 } = await c.from('referrals').insert({
    code, referrer_id: refr.id, patient_name: d.patient_name, patient_mobile: normMobile(d.patient_mobile), patient_age: d.patient_age ?? null,
    category: d.category, urgency: d.urgency, preferred_consultation: d.preferred_consultation, notes: d.notes,
    consent_patient: true, consent_reports: d.consent_reports === 'on', consent_feedback: d.consent_feedback === 'on', lead_id: lead.id ?? null,
  }).select('id').single();
  if (e2) return NextResponse.json({ error: 'Could not save referral' }, { status: 500 });

  if (hasFile) {
    const path = `${refl.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
    const up = await c.storage.from('referral-reports').upload(path, file, { contentType: file.type });
    if (!up.error) await c.from('referral_files').insert({ referral_id: refl.id, storage_path: path, mime: file.type, size_bytes: file.size });
  }
  await logAutomation('referral_notification', 'success', { code });
  await Promise.allSettled([
    emailReception(`${d.urgency === 'urgent' ? 'URGENT ' : ''}Referral ${code} — ${d.category}`, `<p>New referral from <b>${d.doctor_name}</b> (${d.clinic_name}) for <b>${d.category}</b>, urgency <b>${d.urgency}</b>. Open the referral dashboard to acknowledge.</p>`),
    fireWebhook('referral.created', { code, category: d.category, urgency: d.urgency }),
  ]);
  return NextResponse.json({ code, stored: true });
}
