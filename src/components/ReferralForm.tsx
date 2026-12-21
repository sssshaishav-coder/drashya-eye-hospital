'use client';
import { useState } from 'react';
import Link from 'next/link';
import { site } from '@/lib/site';

const CATS = ['Cataract', 'Diabetic retinopathy', 'Glaucoma', 'Retina', 'Paediatric ophthalmology', 'Refractive surgery', 'Emergency eye case', 'Other'];

const F = ({ id, label, ...p }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div><label htmlFor={id} className="label">{label}</label><input id={id} name={id} className="field" {...p} /></div>
);


export function ReferralForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [code, setCode] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('report') as File | null;
    if (file && file.size > 5 * 1024 * 1024) { setState('error'); setMsg('Report file must be under 5 MB.'); return; }
    if (file && file.size > 0 && fd.get('consent_reports') !== 'on') { setState('error'); setMsg('Please confirm patient consent before uploading reports.'); return; }
    setState('sending');
    try {
      const r = await fetch('/api/referrals', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not submit');
      setCode(j.code); setState('done');
    } catch (err) { setState('error'); setMsg((err as Error).message); }
  }

  if (state === 'done') return (
    <div className="rounded-2xl bg-teal-50 p-6" role="status">
      <p className="font-display text-2xl text-navy-900">Referral received</p>
      <p className="mt-2 text-slate-700">Referral code <strong className="text-navy-900">{code}</strong>. Our referral desk will acknowledge it and contact the patient to schedule. Emergency referrals: please also call {site.phone}.</p>
      <Link href={`/refer-a-patient/status?code=${code}`} className="btn-primary mt-4">Track this referral</Link>
    </div>
  );

  return (
    <form onSubmit={submit} className="grid gap-8" encType="multipart/form-data">
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-display text-xl text-navy-900">Referring doctor</legend>
        <F id="doctor_name" label="Doctor’s name" required maxLength={80} />
        <F id="doctor_qualification" label="Qualification / speciality" maxLength={80} placeholder="e.g. MD Medicine, Diabetologist" />
        <F id="clinic_name" label="Clinic / hospital" required maxLength={120} />
        <F id="doctor_mobile" label="Mobile" required inputMode="tel" pattern="[+0-9 ]{10,15}" />
        <F id="doctor_email" label="Email" type="email" maxLength={120} />
        <F id="doctor_reg_no" label="Medical registration no. (optional)" maxLength={40} />
      </fieldset>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-display text-xl text-navy-900">Patient</legend>
        <F id="patient_name" label="Patient name" required maxLength={80} />
        <F id="patient_mobile" label="Patient mobile" required inputMode="tel" pattern="[+0-9 ]{10,15}" />
        <F id="patient_age" label="Age" type="number" min={0} max={120} />
        <div><label htmlFor="category" className="label">Referral for</label><select id="category" name="category" className="field">{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="urgency" className="label">Urgency</label><select id="urgency" name="urgency" className="field"><option value="routine">Routine</option><option value="soon">Within a week</option><option value="urgent">Urgent (same day)</option></select></div>
        <div><label htmlFor="preferred" className="label">Preferred consultation</label><select id="preferred" name="preferred_consultation" className="field"><option>Any available doctor</option><option>Dr. Kuntal Shah</option><option>Dr. Taral Shah</option></select></div>
        <div className="sm:col-span-2"><label htmlFor="notes" className="label">Reason for referral / brief clinical note</label><textarea id="notes" name="notes" rows={3} maxLength={1000} className="field" placeholder="Minimum necessary clinical information" /></div>
        <div className="sm:col-span-2"><label htmlFor="report" className="label">Upload reports (optional · PDF/JPG/PNG · max 5 MB)</label><input id="report" name="report" type="file" accept=".pdf,.jpg,.jpeg,.png" className="field file:mr-3 file:rounded-full file:border-0 file:bg-navy-50 file:px-3 file:py-1" /></div>
      </fieldset>
      <div className="space-y-3 text-sm text-slate-600">
        <label className="flex gap-3"><input type="checkbox" name="consent_patient" required className="mt-1 accent-teal-500" /><span>The patient has agreed to this referral and to being contacted by {site.name}.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="consent_reports" className="mt-1 accent-teal-500" /><span>The patient has consented to sharing the uploaded reports with {site.name}.</span></label>
        <label className="flex gap-3"><input type="checkbox" name="consent_feedback" className="mt-1 accent-teal-500" /><span>The patient has authorised {site.name} to share consultation feedback with me.</span></label>
      </div>
      <button disabled={state === 'sending'} className="btn-primary w-full sm:w-auto">{state === 'sending' ? 'Submitting…' : 'Submit referral'}</button>
      {state === 'error' && <p className="text-sm text-red-600" role="alert">{msg}</p>}
    </form>
  );
}
