'use client';
import { useState } from 'react';
import Link from 'next/link';
import { site, waLink } from '@/lib/site';
import { getAttribution, track } from '@/lib/client';
import { WhatsAppIcon } from './Icons';

type Kind = 'appointment' | 'insurance';
type Props = {
  title?: string;
  speciality?: string;
  specialityOptions?: string[];
  kind?: Kind;
  compact?: boolean;
  dark?: boolean;
};

export function EnquiryForm({ title = 'Book an Appointment', speciality, specialityOptions = [], kind = 'appointment', compact, dark }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<{ ref?: string; stored?: boolean; wa?: string; error?: string }>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(fd.entries());
    body.consent_contact = fd.get('consent_contact') === 'on';
    body.consent_marketing = fd.get('consent_marketing') === 'on';
    body.kind = kind;
    body.attribution = getAttribution();
    body.page = location.pathname;
    setState('sending');

    const waText = [
      `Hello, I would like to ${kind === 'insurance' ? 'check my insurance eligibility' : 'book an appointment'} at ${site.name}.`,
      `Name: ${body.name}`, `Mobile: ${body.mobile}`,
      body.speciality && `Regarding: ${body.speciality}`,
      body.preferred_date && `Preferred date: ${body.preferred_date}`,
      body.insurer && `Insurer/TPA: ${body.insurer}`,
    ].filter(Boolean).join('\n');

    try {
      const r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Something went wrong');
      setResult({ ref: j.ref, stored: j.stored, wa: waLink(waText) });
      setState('done');
      track('form_submit', { kind, speciality: String(body.speciality || ''), path: location.pathname });
    } catch (err) {
      setResult({ error: String((err as Error).message), wa: waLink(waText) });
      setState('error');
    }
  }

  const tone = dark ? 'text-white' : 'text-navy-900';

  if (state === 'done') {
    return (
      <div className={`rounded-2xl ${dark ? 'bg-white/10' : 'bg-teal-50'} p-6`} role="status">
        <p className={`font-display text-xl ${tone}`}>Thank you — we have your request.</p>
        {result.stored ? (
          <p className={`mt-2 text-sm ${dark ? 'text-navy-100' : 'text-slate-700'}`}>Reference <strong>{result.ref}</strong>. Our reception team will call you during OPD hours ({site.hours.opd}) to confirm a time.</p>
        ) : (
          <p className={`mt-2 text-sm ${dark ? 'text-navy-100' : 'text-slate-700'}`}>To make sure it reaches the team right away, please also send it on WhatsApp — the details are already filled in.</p>
        )}
        <a href={result.wa} target="_blank" rel="noopener" className="btn mt-4 bg-[#25D366] text-white hover:bg-[#1fb757]"><WhatsAppIcon /> {result.stored ? 'Also message on WhatsApp' : 'Send on WhatsApp'}</a>
        <p className={`mt-4 text-xs ${dark ? 'text-navy-200' : 'text-slate-500'}`}>For an eye emergency, call {site.phone} now — do not wait for a call back.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate={false}>
      {!compact && <p className={`font-display text-2xl ${tone}`}>{title}</p>}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor={`n-${kind}`}>Full name</label><input id={`n-${kind}`} name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" /></div>
        <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor={`m-${kind}`}>Mobile number</label><input id={`m-${kind}`} name="mobile" required inputMode="tel" pattern="[+0-9 ]{10,15}" autoComplete="tel" placeholder="10-digit mobile" className="field" /></div>
      </div>
      {kind === 'insurance' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="ins">Insurance company / TPA</label><input id="ins" name="insurer" required maxLength={80} className="field" /></div>
          <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="pt">Policy type</label>
            <select id="pt" name="policy_type" className="field" defaultValue=""><option value="" disabled>Select</option><option>Individual / family health policy</option><option>Employer group policy</option><option>Government scheme</option><option>VMC employee</option><option>Not sure</option></select></div>
          <div className="sm:col-span-2"><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="tr">Proposed treatment</label><input id="tr" name="speciality" defaultValue={speciality} placeholder="e.g. Cataract surgery" maxLength={80} className="field" /></div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {speciality ? <input type="hidden" name="speciality" value={speciality} /> : (
            <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="sp">Reason for visit</label>
              <select id="sp" name="speciality" className="field" defaultValue="General eye check-up">
                {['General eye check-up', ...specialityOptions].map((o) => <option key={o}>{o}</option>)}
              </select></div>
          )}
          <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="pd">Preferred date</label><input id="pd" name="preferred_date" type="date" min={new Date().toISOString().slice(0, 10)} className="field" /></div>
          {!compact && <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="ag">Patient age <span className="font-normal text-slate-400">(optional)</span></label><input id="ag" name="age" type="number" min={0} max={120} className="field" /></div>}
          {!compact && <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor="ps">Preferred session</label><select id="ps" name="preferred_session" className="field"><option>Morning (10 am – 2 pm)</option><option>Evening (5:30 – 8:30 pm)</option><option>Any</option></select></div>}
        </div>
      )}
      {!compact && <div><label className={`label ${dark ? '!text-white' : ''}`} htmlFor={`msg-${kind}`}>Anything we should know? <span className="font-normal text-slate-400">(optional — please don’t share detailed medical records here)</span></label><textarea id={`msg-${kind}`} name="message" rows={3} maxLength={600} className="field" /></div>}
      <label className={`flex items-start gap-3 text-sm ${dark ? 'text-navy-100' : 'text-slate-600'}`}>
        <input type="checkbox" name="consent_contact" required className="mt-1 h-4 w-4 accent-teal-500" />
        <span>I agree that {site.name} may contact me by phone, SMS or WhatsApp about this enquiry, and process these details as described in the <Link href="/privacy-policy" className="underline">privacy policy</Link>.</span>
      </label>
      <label className={`flex items-start gap-3 text-sm ${dark ? 'text-navy-100' : 'text-slate-600'}`}>
        <input type="checkbox" name="consent_marketing" className="mt-1 h-4 w-4 accent-teal-500" />
        <span>Optional: send me eye-health tips and check-up reminders. I can opt out any time.</span>
      </label>
      <button disabled={state === 'sending'} className="btn-teal w-full sm:w-auto">{state === 'sending' ? 'Sending…' : title}</button>
      {state === 'error' && (
        <p className="text-sm text-red-600" role="alert">{result.error}. You can <a className="font-semibold underline" href={result.wa} target="_blank" rel="noopener">send this on WhatsApp</a> or call {site.phone}.</p>
      )}
    </form>
  );
}
