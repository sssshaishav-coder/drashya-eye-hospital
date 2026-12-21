'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAdmin, Badge, fmt } from '@/components/AdminShell';

type A = { key: string; label: string; enabled: boolean; last_run_at?: string };
type Log = { id: number; automation: string; status: string; detail: Record<string, unknown>; created_at: string };

export default function Page() {
  const { api, me } = useAdmin();
  const [a, setA] = useState<A[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => { api<{ automations: A[]; logs: Log[] }>('automations').then((j) => { setA(j.automations || []); setLogs(j.logs || []); }).catch((e) => setMsg(e.message)); }, [api]);
  useEffect(load, [load]);
  const toggle = (k: string, enabled: boolean) => api(`automations/${k}`, { method: 'PATCH', body: JSON.stringify({ enabled }) }).then(load).catch((e) => setMsg(e.message));
  const integ = me?.integrations || {};
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl text-navy-900">Automations</h1>
      <p className="text-sm text-slate-600">Each automation can be switched off instantly. Failed sends are retried 3 times with back-off and logged below. Manual override: change the lead or referral directly in the CRM.</p>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {a.map((x) => {
          const needs = x.key.startsWith('wa_') ? integ.whatsappApi : x.key.includes('email') || x.key.includes('report') || x.key.includes('calendar') || x.key.includes('alert') ? integ.email : x.key === 'gsc_sync' ? integ.searchConsole : true;
          return (
            <div key={x.key} className="card flex items-start justify-between gap-3 !p-4">
              <div><p className="text-sm font-semibold capitalize text-navy-900">{x.label}</p><p className="mt-1 text-xs text-slate-500">Last run: {fmt(x.last_run_at)}</p>{!needs && <Badge tone="amber">Credentials pending</Badge>}</div>
              <label className="relative inline-flex cursor-pointer items-center"><input type="checkbox" checked={x.enabled} onChange={(e) => toggle(x.key, e.target.checked)} className="peer sr-only" disabled={me?.demo} /><span className="h-6 w-11 rounded-full bg-slate-200 transition-colors peer-checked:bg-teal-500" /><span className="absolute left-1 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" /></label>
            </div>);
        })}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white">
        <table className="w-full text-left text-sm"><thead className="bg-navy-50 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">When</th><th className="px-3 py-2">Automation</th><th className="px-3 py-2">Result</th><th className="px-3 py-2">Detail</th></tr></thead>
          <tbody>{logs.map((l) => <tr key={l.id} className="border-t border-navy-100"><td className="px-3 py-2 text-xs">{fmt(l.created_at)}</td><td className="px-3 py-2">{l.automation}</td><td className="px-3 py-2"><Badge tone={l.status === 'success' ? 'teal' : l.status === 'error' ? 'red' : 'slate'}>{l.status}</Badge></td><td className="px-3 py-2 text-xs text-slate-500">{JSON.stringify(l.detail).slice(0, 140)}</td></tr>)}
            {logs.length === 0 && <tr><td colSpan={4} className="px-3 py-6 text-center text-slate-500">No runs logged yet.</td></tr>}</tbody></table>
      </div>
    </div>
  );
}
