'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAdmin, Badge, fmt } from '@/components/AdminShell';

type Ref = { id: string; code: string; patient_name: string; patient_mobile?: string; patient_age?: number; category: string; urgency: string; status: string; notes?: string; preferred_consultation?: string; consent_feedback: boolean; consent_reports?: boolean; appointment_at?: string; feedback_note?: string; created_at: string; referrers: { name: string; clinic_name: string; mobile: string; email?: string }; referral_files: { id: string; storage_path: string }[] };
const ST = ['received', 'acknowledged', 'scheduled', 'seen', 'feedback_sent', 'closed', 'could_not_contact'];

export default function Page() {
  const { api } = useAdmin();
  const [list, setList] = useState<Ref[]>([]);
  const [sel, setSel] = useState<Ref | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => { api<{ referrals: Ref[] }>('referrals').then((j) => setList(j.referrals || [])).catch((e) => setMsg(e.message)); }, [api]);
  useEffect(load, [load]);
  const save = async (patch: Partial<Ref>) => { if (!sel) return; try { await api(`referrals/${sel.id}`, { method: 'PATCH', body: JSON.stringify(patch) }); setSel({ ...sel, ...patch }); setMsg('Saved'); load(); } catch (e) { setMsg((e as Error).message); } };
  const file = async (fid: string) => { try { const j = await api<{ url: string }>(`referrals/${sel!.id}/file?f=${fid}`); window.open(j.url, '_blank'); } catch (e) { setMsg((e as Error).message); } };
  const counts = (k: string) => list.filter((r) => r.status === k).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl text-navy-900">Referral desk</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{['received', 'acknowledged', 'scheduled', 'seen'].map((k) => <div key={k} className="card !p-4"><p className="text-xs text-slate-500">{k}</p><p className="font-display text-3xl text-navy-900">{counts(k)}</p></div>)}</div>
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white">
          <table className="w-full text-left text-sm"><thead className="bg-navy-50 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Code</th><th className="px-3 py-2">Referred by</th><th className="px-3 py-2">For</th><th className="px-3 py-2">Urgency</th><th className="px-3 py-2">Status</th></tr></thead>
            <tbody>{list.map((r) => <tr key={r.id} onClick={() => setSel(r)} className="cursor-pointer border-t border-navy-100 hover:bg-teal-50/40"><td className="px-3 py-2.5 font-semibold text-navy-900">{r.code}<br /><span className="text-xs font-normal text-slate-500">{fmt(r.created_at)}</span></td><td className="px-3 py-2.5">{r.referrers?.name}<br /><span className="text-xs text-slate-500">{r.referrers?.clinic_name}</span></td><td className="px-3 py-2.5">{r.category}</td><td className="px-3 py-2.5"><Badge tone={r.urgency === 'urgent' ? 'red' : r.urgency === 'soon' ? 'amber' : 'slate'}>{r.urgency}</Badge></td><td className="px-3 py-2.5"><Badge>{r.status.replace(/_/g, ' ')}</Badge></td></tr>)}
              {list.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-500">No referrals yet.</td></tr>}</tbody></table>
        </div>
        <aside>{!sel ? <div className="card text-sm text-slate-500">Select a referral.</div> : (
          <div className="card space-y-3 text-sm">
            <p className="text-xs text-slate-500">{sel.code}</p><p className="font-display text-xl text-navy-900">{sel.patient_name}{sel.patient_age ? `, ${sel.patient_age}` : ''}</p>
            {sel.patient_mobile && <p><a className="font-semibold text-navy-800" href={`tel:+${sel.patient_mobile}`}>Call patient</a></p>}
            <p><strong>{sel.category}</strong> · {sel.preferred_consultation}</p>
            {sel.notes && <p className="rounded-xl bg-navy-50 p-3">{sel.notes}</p>}
            <p className="text-slate-600">Referring: {sel.referrers?.name}, {sel.referrers?.clinic_name} · <a href={`tel:+${sel.referrers?.mobile}`} className="font-semibold">call</a>{sel.referrers?.email && <> · <a href={`mailto:${sel.referrers.email}`} className="font-semibold">email</a></>}</p>
            <p className="text-xs">Feedback authorised: {sel.consent_feedback ? <Badge tone="teal">yes</Badge> : <Badge tone="amber">no</Badge>}</p>
            {sel.referral_files?.map((f) => <button key={f.id} onClick={() => file(f.id)} className="block text-left text-xs font-semibold text-teal-700 underline">View report (secure link, 2 min)</button>)}
            <label className="block text-xs text-slate-500">Status<select value={sel.status} onChange={(e) => save({ status: e.target.value })} className="field mt-1 !py-2">{ST.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</select></label>
            <label className="block text-xs text-slate-500">Appointment<input type="datetime-local" defaultValue={sel.appointment_at?.slice(0, 16)} onBlur={(e) => e.target.value && save({ appointment_at: new Date(e.target.value).toISOString(), status: 'scheduled' })} className="field mt-1 !py-2" /></label>
            <label className="block text-xs text-slate-500">Feedback note to referring doctor{!sel.consent_feedback && ' (not authorised)'}<textarea disabled={!sel.consent_feedback} defaultValue={sel.feedback_note} onBlur={(e) => save({ feedback_note: e.target.value })} rows={3} className="field mt-1" /></label>
            {msg && <p className="text-xs text-slate-500">{msg}</p>}
          </div>)}</aside>
      </div>
    </div>
  );
}
