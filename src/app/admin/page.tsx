'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin, Badge } from '@/components/AdminShell';

type Stats = {
  today: Record<string, number>;
  crm: { total30: number; booked30: number; visited30: number; conversion30: number; bySource: [string, number][]; bySpeciality: [string, number][]; pipeline: [string, number][]; monthly: [string, number][]; referrals30: number };
  growth: { whatsappClicks: number; callClicks: number; formSubmits: number; topPagesByActions: [string, number][]; appointmentPages: [string, number][]; organicClicks: number; organicImpressions: number; topQueries: [string, number][] };
  content: { pendingReview: number; published: number };
};

const Tile = ({ label, value, href, tone }: { label: string; value: number | string; href?: string; tone?: string }) => {
  const inner = <div className={`card !p-4 ${tone || ''}`}><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-1 font-display text-3xl text-navy-900">{value}</p></div>;
  return href ? <Link href={href}>{inner}</Link> : inner;
};
const Bars = ({ rows, unit = '' }: { rows: [string, number][]; unit?: string }) => {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return <ul className="space-y-2">{rows.map(([k, v]) => <li key={k} className="text-sm"><div className="flex justify-between gap-2"><span className="truncate text-slate-700">{k.replace(/_/g, ' ')}</span><span className="font-semibold text-navy-900">{v}{unit}</span></div><div className="mt-1 h-1.5 rounded-full bg-navy-50"><div className="h-1.5 rounded-full bg-teal-400" style={{ width: `${(v / max) * 100}%` }} /></div></li>)}</ul>;
};

export default function Dashboard() {
  const { api, me } = useAdmin();
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api<Stats>('stats').then(setS).catch((e) => setErr(e.message)); }, [api]);
  if (err) return <p className="text-red-600">{err}</p>;
  if (!s) return <p className="text-slate-500">Loading…</p>;
  const integ = me?.integrations || {};
  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-3 font-display text-xl text-navy-900">Today</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <Tile label="New enquiries" value={s.today.newLeads} href="/admin/leads" />
          <Tile label="Appointments today" value={s.today.appointmentsToday} href="/admin/leads" />
          <Tile label="Pending calls" value={s.today.pendingCalls} href="/admin/leads?status=new" tone={s.today.pendingCalls ? '!border-amber-200' : ''} />
          <Tile label="Pending WhatsApp" value={s.today.pendingWhatsApp} href="/admin/leads?source=whatsapp" />
          <Tile label="New referrals" value={s.today.referrals} href="/admin/referrals" />
          <Tile label="Missed appointments" value={s.today.missed} href="/admin/leads" />
          <Tile label="Follow-ups due" value={s.today.followUpsDue} href="/admin/leads" />
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h3 className="font-display text-lg text-navy-900">Last 30 days</h3>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Tile label="Enquiries" value={s.crm.total30} /><Tile label="Appointments booked" value={s.crm.booked30} /><Tile label="Visited" value={s.crm.visited30} /><Tile label="Conversion" value={`${s.crm.conversion30}%`} /><Tile label="Doctor referrals" value={s.crm.referrals30} />
          </div>
          <h4 className="mt-6 text-sm font-semibold text-navy-900">Monthly enquiries</h4>
          <div className="mt-3 flex h-32 items-end gap-3">{s.crm.monthly.map(([m, v]) => { const max = Math.max(1, ...s.crm.monthly.map((x) => x[1])); return <div key={m} className="flex flex-1 flex-col items-center gap-1"><span className="text-xs font-semibold text-navy-900">{v}</span><div className="w-full rounded-t-lg bg-navy-700" style={{ height: `${(v / max) * 96}px` }} /><span className="text-[10px] text-slate-500">{m.slice(5)}/{m.slice(2, 4)}</span></div>; })}</div>
        </div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Lead pipeline</h3><Bars rows={s.crm.pipeline} /></div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Enquiries by source</h3><Bars rows={s.crm.bySource} /></div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Enquiries by speciality</h3><Bars rows={s.crm.bySpeciality} /></div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Pages generating appointments</h3>{s.growth.appointmentPages.length ? <Bars rows={s.growth.appointmentPages} /> : <p className="text-sm text-slate-500">No data yet.</p>}</div>
      </section>
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="card"><h3 className="font-display text-lg text-navy-900">Growth (30 days)</h3>
          <div className="mt-4 grid grid-cols-3 gap-3"><Tile label="WhatsApp clicks" value={s.growth.whatsappClicks} /><Tile label="Call clicks" value={s.growth.callClicks} /><Tile label="Forms" value={s.growth.formSubmits} /></div>
          <p className="mt-4 text-sm text-slate-600">Google organic: <strong>{s.growth.organicClicks}</strong> clicks · {s.growth.organicImpressions} impressions {!integ.searchConsole && <Badge tone="amber">Search Console pending</Badge>}</p>
        </div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Top search queries</h3>{s.growth.topQueries.length ? <Bars rows={s.growth.topQueries} /> : <p className="text-sm text-slate-500">Appears after Search Console is connected and data accrues.</p>}</div>
        <div className="card"><h3 className="mb-4 font-display text-lg text-navy-900">Most-actioned pages</h3>{s.growth.topPagesByActions.length ? <Bars rows={s.growth.topPagesByActions} /> : <p className="text-sm text-slate-500">No data yet.</p>}</div>
      </section>
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="card"><h3 className="font-display text-lg text-navy-900">Content</h3><p className="mt-2 text-sm text-slate-600">{s.content.pendingReview} awaiting clinical review · {s.content.published} published</p><Link href="/admin/content" className="btn-primary mt-4">Open content studio</Link></div>
        <div className="card"><h3 className="font-display text-lg text-navy-900">Integrations</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">{Object.entries(integ).map(([k, v]) => <li key={k} className="flex items-center justify-between gap-2 rounded-lg bg-navy-50/60 px-3 py-2"><span>{k}</span><Badge tone={v ? 'teal' : 'amber'}>{v ? 'Connected' : 'Pending'}</Badge></li>)}</ul></div>
      </section>
    </div>
  );
}
