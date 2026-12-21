'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAdmin, Badge, fmt } from '@/components/AdminShell';

type Lead = { id: string; ref: string; kind: string; name: string; mobile: string; email?: string; age?: number; speciality?: string; preferred_doctor?: string; preferred_date?: string; preferred_session?: string; message?: string; insurer?: string; policy_type?: string; source: string; landing_page?: string; status: string; appointment_status?: string; appointment_at?: string; follow_up_at?: string; notes?: string; consent_contact: boolean; consent_marketing: boolean; created_at: string; assigned_to?: string };
const STAGES = ['new', 'contacted', 'appointment_scheduled', 'visited', 'treatment_advised', 'treatment_completed', 'follow_up', 'not_converted', 'closed'];
const label = (s: string) => s.replace(/_/g, ' ');

function Leads() {
  const { api, me } = useAdmin();
  const sp = useSearchParams();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [status, setStatus] = useState(sp.get('status') || '');
  const [sel, setSel] = useState<Lead | null>(null);
  const [acts, setActs] = useState<{ id: number; type: string; detail: Record<string, unknown>; created_at: string }[]>([]);
  const [tasks, setTasks] = useState<{ id: string; title: string; due_at: string; leads?: { ref: string; name: string } }[]>([]);
  const [staff, setStaff] = useState<{ user_id: string; full_name: string }[]>([]);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    const q = new URLSearchParams(); if (status) q.set('status', status); if (sp.get('source')) q.set('source', sp.get('source')!);
    api<{ leads: Lead[] }>(`leads?${q}`).then((j) => setLeads(j.leads || [])).catch((e) => setMsg(e.message));
    api<{ tasks: typeof tasks }>('tasks').then((j) => setTasks(j.tasks || [])).catch(() => {});
    api<{ staff: typeof staff }>('staff').then((j) => setStaff(j.staff || [])).catch(() => {});
  }, [api, status, sp]);
  useEffect(load, [load]);

  async function open(l: Lead) {
    setSel(l); setActs([]);
    if (!me?.demo) api<{ activities: typeof acts }>(`leads/${l.id}`).then((j) => setActs(j.activities || [])).catch(() => {});
  }
  async function save(patch: Partial<Lead>) {
    if (!sel) return;
    try { await api(`leads/${sel.id}`, { method: 'PATCH', body: JSON.stringify(patch) }); setSel({ ...sel, ...patch }); setMsg('Saved'); load(); }
    catch (e) { setMsg((e as Error).message); }
  }
  async function note(text: string) {
    if (!sel || !text.trim()) return;
    try { await api(`leads/${sel.id}/note`, { method: 'POST', body: JSON.stringify({ text }) }); open(sel); } catch (e) { setMsg((e as Error).message); }
  }

  const exportCsv = () => {
    const cols = ['ref', 'created_at', 'name', 'mobile', 'speciality', 'source', 'status', 'appointment_status', 'appointment_at', 'landing_page'] as const;
    const csv = [cols.join(','), ...leads.map((l) => cols.map((c) => `"${String(l[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `drashya-leads-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="mr-auto font-display text-2xl text-navy-900">Leads</h1>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="field !w-auto !py-2 text-sm"><option value="">All stages</option>{STAGES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
          <button onClick={exportCsv} className="btn-ghost !py-2">Export CSV</button>
        </div>
        {tasks.length > 0 && <div className="card mt-4 !p-4"><p className="text-sm font-semibold text-navy-900">Open follow-up tasks</p><ul className="mt-2 space-y-1 text-sm">{tasks.map((t) => <li key={t.id} className="flex items-center justify-between gap-3"><span>{t.title} {t.leads && <span className="text-slate-400">· {t.leads.ref}</span>}</span><button onClick={() => api(`tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: true }) }).then(load).catch((e) => setMsg(e.message))} className="text-xs font-semibold text-teal-700">Done</button></li>)}</ul></div>}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-navy-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-2">Ref / received</th><th className="px-3 py-2">Patient</th><th className="px-3 py-2">For</th><th className="px-3 py-2">Source</th><th className="px-3 py-2">Stage</th></tr></thead>
            <tbody>{leads.map((l) => (
              <tr key={l.id} onClick={() => open(l)} className={`cursor-pointer border-t border-navy-100 hover:bg-teal-50/40 ${sel?.id === l.id ? 'bg-teal-50/60' : ''}`}>
                <td className="px-3 py-2.5"><span className="font-semibold text-navy-900">{l.ref}</span><br /><span className="text-xs text-slate-500">{fmt(l.created_at)}</span></td>
                <td className="px-3 py-2.5">{l.name}<br /><span className="text-xs text-slate-500">{l.kind === 'insurance' ? 'Insurance query' : l.preferred_session || ''}</span></td>
                <td className="px-3 py-2.5">{l.speciality || '—'}</td>
                <td className="px-3 py-2.5"><Badge tone="slate">{label(l.source)}</Badge></td>
                <td className="px-3 py-2.5"><Badge tone={l.status === 'new' ? 'amber' : ['visited', 'treatment_completed'].includes(l.status) ? 'teal' : 'navy'}>{label(l.status)}</Badge></td>
              </tr>
            ))}{leads.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-500">No leads yet.</td></tr>}</tbody>
          </table>
        </div>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        {!sel ? <div className="card text-sm text-slate-500">Select a lead to view and update.</div> : (
          <div className="card space-y-4">
            <div><p className="text-xs text-slate-500">{sel.ref} · {fmt(sel.created_at)}</p><p className="font-display text-2xl text-navy-900">{sel.name}</p>
              <p className="mt-1 text-sm"><a className="font-semibold text-navy-800" href={`tel:+${sel.mobile}`}>+{sel.mobile}</a> · <a className="font-semibold text-[#128C7E]" target="_blank" rel="noopener" href={`https://wa.me/${sel.mobile}`}>WhatsApp</a></p></div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {([['For', sel.speciality], ['Preferred', [sel.preferred_date, sel.preferred_session].filter(Boolean).join(' · ')], ['Age', sel.age], ['Insurer', sel.insurer], ['Policy', sel.policy_type], ['Landing page', sel.landing_page], ['Contact consent', sel.consent_contact ? 'Yes' : 'No'], ['Marketing consent', sel.consent_marketing ? 'Yes' : 'No']] as [string, unknown][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="text-navy-900">{String(v)}</dd></div>)}
            </dl>
            {sel.message && <p className="rounded-xl bg-navy-50 p-3 text-sm text-slate-700">{sel.message}</p>}
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-slate-500">Stage<select value={sel.status} onChange={(e) => save({ status: e.target.value })} className="field mt-1 !py-2 text-sm">{STAGES.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select></label>
              <label className="text-xs text-slate-500">Assigned to<select value={sel.assigned_to || ''} onChange={(e) => save({ assigned_to: e.target.value || undefined })} className="field mt-1 !py-2 text-sm"><option value="">Unassigned</option>{staff.map((s) => <option key={s.user_id} value={s.user_id}>{s.full_name}</option>)}</select></label>
              <label className="text-xs text-slate-500">Appointment<input type="datetime-local" defaultValue={sel.appointment_at?.slice(0, 16)} onBlur={(e) => e.target.value && save({ appointment_at: new Date(e.target.value).toISOString() })} className="field mt-1 !py-2 text-sm" /></label>
              <label className="text-xs text-slate-500">Appointment status<select value={sel.appointment_status || 'requested'} onChange={(e) => save({ appointment_status: e.target.value })} className="field mt-1 !py-2 text-sm">{['requested', 'confirmed', 'attended', 'missed', 'cancelled', 'rescheduled'].map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="col-span-2 text-xs text-slate-500">Follow-up date<input type="date" defaultValue={sel.follow_up_at?.slice(0, 10)} onBlur={(e) => e.target.value && save({ follow_up_at: new Date(e.target.value + 'T10:00:00+05:30').toISOString() })} className="field mt-1 !py-2 text-sm" /></label>
            </div>
            <p className="text-xs text-slate-400">Setting status “confirmed” with a date sends the approved WhatsApp confirmation (if the API is connected and the patient consented).</p>
            <form onSubmit={(e) => { e.preventDefault(); const t = (e.currentTarget.elements.namedItem('n') as HTMLTextAreaElement); note(t.value); t.value = ''; }}>
              <textarea name="n" rows={2} placeholder="Add a call note…" className="field text-sm" /><button className="btn-primary mt-2 !py-2">Add note</button>
            </form>
            {msg && <p className="text-xs text-slate-500">{msg}</p>}
            <ul className="max-h-60 space-y-2 overflow-y-auto text-xs">{acts.map((a) => <li key={a.id} className="rounded-lg bg-navy-50/60 p-2"><span className="font-semibold text-navy-900">{label(a.type)}</span> · {fmt(a.created_at)}<br /><span className="text-slate-600">{String((a.detail as { text?: string }).text || (a.detail as { inbound?: string }).inbound || JSON.stringify(a.detail))}</span></li>)}</ul>
          </div>
        )}
      </aside>
    </div>
  );
}
export default function Page() { return <Suspense><Leads /></Suspense>; }
