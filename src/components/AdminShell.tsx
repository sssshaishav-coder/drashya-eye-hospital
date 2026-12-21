'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type Me = { demo?: boolean; staff: { full_name: string; role: string; is_clinical_reviewer: boolean }; integrations: Record<string, boolean> };
type Ctx = { api: <T = Record<string, unknown>>(path: string, init?: RequestInit) => Promise<T>; me: Me | null };
const AdminCtx = createContext<Ctx>({ api: async () => ({}) as never, me: null });
export const useAdmin = () => useContext(AdminCtx);

let sb: SupabaseClient | null = null;
const supa = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return (sb ||= createClient(url, key));
};

const NAV = [['/admin', 'Dashboard'], ['/admin/leads', 'CRM · Leads'], ['/admin/referrals', 'Referrals'], ['/admin/content', 'Blog & Content'], ['/admin/automations', 'Automations']];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const c = supa();
    if (!c) { setReady(true); return; }
    c.auth.getSession().then(({ data }) => { setToken(data.session?.access_token || null); setReady(true); });
    const { data: sub } = c.auth.onAuthStateChange((_e, s) => setToken(s?.access_token || null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const api = useCallback(async <T,>(p: string, init: RequestInit = {}) => {
    const r = await fetch(`/api/admin/${p}`, { ...init, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Request failed');
    return j as T;
  }, [token]);

  useEffect(() => { if (ready) api<Me>('me').then(setMe).catch((e) => setErr(e.message)); }, [ready, token, api]);
  const value = useMemo(() => ({ api, me }), [api, me]);

  if (!ready) return null;
  if (!me) return <Login error={err} hasAuth={!!supa()} />;

  return (
    <AdminCtx.Provider value={value}>
      <div className="min-h-screen bg-navy-50/50 pb-24">
        {me.demo && <div className="bg-amber-400 px-4 py-2 text-center text-sm font-semibold text-amber-950">DEMO MODE — database not connected. All records shown are sample data marked “DEMO”. Nothing can be saved.</div>}
        <div className="border-b border-navy-100 bg-white">
          <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
            <p className="font-display text-lg text-navy-900">Drashya · Admin</p>
            <nav className="flex flex-wrap gap-1">{NAV.map(([h, l]) => <Link key={h} href={h} className={`rounded-full px-3 py-1.5 text-sm ${path === h ? 'bg-navy-800 text-white' : 'text-slate-600 hover:bg-navy-50'}`}>{l}</Link>)}</nav>
            <div className="flex items-center gap-3 text-sm text-slate-500">{me.staff.full_name} · {me.staff.role}{me.staff.is_clinical_reviewer && ' · reviewer'}
              {!me.demo && <button className="font-semibold text-navy-800" onClick={() => supa()?.auth.signOut().then(() => location.reload())}>Sign out</button>}</div>
          </div>
        </div>
        <div className="container-x mt-6">{children}</div>
      </div>
    </AdminCtx.Provider>
  );
}

function Login({ error, hasAuth }: { error: string; hasAuth: boolean }) {
  const [msg, setMsg] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const { error } = await supa()!.auth.signInWithOtp({ email: String(fd.get('email')), options: { emailRedirectTo: `${location.origin}/admin`, shouldCreateUser: false } });
    setMsg(error ? error.message : 'Check your email for a secure sign-in link.');
  }
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="card w-full max-w-sm">
        <p className="font-display text-2xl text-navy-900">Staff sign-in</p>
        {!hasAuth ? <p className="mt-3 text-sm text-slate-600">Authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.</p> : (
          <form onSubmit={submit} className="mt-4 grid gap-3">
            <input name="email" type="email" required placeholder="you@hospital email" className="field" autoComplete="email" />
            <button className="btn-primary">Email me a sign-in link</button>
            {(msg || error) && <p className="text-sm text-slate-600">{msg || error}</p>}
            <p className="text-xs text-slate-400">Only staff accounts added by the administrator can sign in.</p>
          </form>
        )}
      </div>
    </div>
  );
}

export const Badge = ({ children, tone = 'navy' }: { children: React.ReactNode; tone?: 'navy' | 'teal' | 'amber' | 'red' | 'slate' }) => {
  const t = { navy: 'bg-navy-50 text-navy-800', teal: 'bg-teal-50 text-teal-700', amber: 'bg-amber-50 text-amber-800', red: 'bg-red-50 text-red-700', slate: 'bg-slate-100 text-slate-600' }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${t}`}>{children}</span>;
};
export const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) : '—');
