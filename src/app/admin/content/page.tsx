'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin, Badge, fmt } from '@/components/AdminShell';

type Idea = { id: string; title: string; category: string; search_intent?: string; primary_keyword?: string; secondary_keywords?: string[]; local_relevance?: string; status: string; planned_date?: string; post_id?: string; posts?: { status: string; gsc_clicks: number; gsc_impressions: number } };
type Post = { id: string; title: string; category: string; status: string; ai_generated: boolean; reviewer_name?: string; published_at?: string; updated_at: string; gsc_clicks?: number; gsc_impressions?: number };
const tone = (s: string) => (s === 'published' ? 'teal' : s === 'in_review' ? 'amber' : s === 'changes_requested' ? 'red' : 'slate') as 'teal' | 'amber' | 'red' | 'slate';

export default function Page() {
  const { api, me } = useAdmin();
  const router = useRouter();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const load = useCallback(() => {
    api<{ ideas: Idea[] }>('ideas').then((j) => setIdeas(j.ideas || [])).catch((e) => setMsg(e.message));
    api<{ posts: Post[] }>('posts').then((j) => setPosts(j.posts || [])).catch(() => {});
  }, [api]);
  useEffect(load, [load]);

  const gen = async () => { setBusy('ideas'); setMsg(''); try { const j = await api<{ added: number }>('ideas/generate', { method: 'POST' }); setMsg(`${j.added} new ideas added.`); load(); } catch (e) { setMsg((e as Error).message); } setBusy(''); };
  const draft = async (id: string) => { setBusy(id); setMsg('Drafting… this can take up to a minute.'); try { const j = await api<{ id: string }>('posts/generate', { method: 'POST', body: JSON.stringify({ idea_id: id }) }); router.push(`/admin/content/${j.id}`); } catch (e) { setMsg((e as Error).message); setBusy(''); } };
  const newPost = async () => { try { const j = await api<{ id: string }>('posts', { method: 'POST', body: JSON.stringify({ title: 'Untitled draft', slug: `draft-${Date.now()}`, category: 'Frequently Asked Eye Questions' }) }); router.push(`/admin/content/${j.id}`); } catch (e) { setMsg((e as Error).message); } };
  const plan = (id: string, planned_date: string) => api(`ideas/${id}`, { method: 'PATCH', body: JSON.stringify({ planned_date }) }).then(load).catch((e) => setMsg(e.message));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto font-display text-2xl text-navy-900">Blog & content studio</h1>
        <button onClick={gen} disabled={!!busy || me?.demo} className="btn-teal !py-2">{busy === 'ideas' ? 'Researching…' : 'Generate 10 new ideas'}</button>
        <button onClick={newPost} disabled={me?.demo} className="btn-ghost !py-2">New blank draft</button>
      </div>
      <p className="rounded-xl bg-navy-50 p-3 text-sm text-slate-600">Workflow: AI research → AI draft → <strong>clinical review by an authorised ophthalmologist</strong> → approval → scheduled publication → social drafts → Search Console tracking. Nothing is published without a recorded clinical review — the database enforces this.</p>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}

      <section>
        <h2 className="mb-3 font-display text-xl text-navy-900">Editorial calendar</h2>
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white">
          <table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-navy-50 text-xs uppercase text-slate-500"><tr>{['Topic', 'Intent', 'Primary keyword', 'Secondary', 'Local relevance', 'Status', 'Planned', 'Performance', ''].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
            <tbody>{ideas.map((i) => (
              <tr key={i.id} className="border-t border-navy-100 align-top">
                <td className="px-3 py-2.5"><p className="font-medium text-navy-900">{i.title}</p><p className="text-xs text-slate-500">{i.category}</p></td>
                <td className="px-3 py-2.5">{i.search_intent}</td><td className="px-3 py-2.5">{i.primary_keyword}</td>
                <td className="px-3 py-2.5 text-xs text-slate-600">{i.secondary_keywords?.join(', ')}</td><td className="px-3 py-2.5 text-xs text-slate-600">{i.local_relevance}</td>
                <td className="px-3 py-2.5"><Badge tone={tone(i.posts?.status || i.status)}>{(i.posts?.status || i.status).replace(/_/g, ' ')}</Badge></td>
                <td className="px-3 py-2.5"><input type="date" defaultValue={i.planned_date || ''} onBlur={(e) => e.target.value && plan(i.id, e.target.value)} className="rounded-lg border border-navy-100 px-2 py-1 text-xs" /></td>
                <td className="px-3 py-2.5 text-xs">{i.posts ? `${i.posts.gsc_clicks} clicks / ${i.posts.gsc_impressions} impr.` : '—'}</td>
                <td className="px-3 py-2.5">{i.post_id ? <Link href={`/admin/content/${i.post_id}`} className="text-xs font-semibold text-teal-700">Open draft</Link> : <button disabled={!!busy || me?.demo} onClick={() => draft(i.id)} className="text-xs font-semibold text-teal-700 disabled:opacity-40">{busy === i.id ? 'Drafting…' : 'AI draft'}</button>}</td>
              </tr>))}{ideas.length === 0 && <tr><td colSpan={9} className="px-3 py-8 text-center text-slate-500">No ideas yet — click “Generate 10 new ideas”.</td></tr>}</tbody></table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl text-navy-900">Articles</h2>
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white">
          <table className="w-full text-left text-sm"><thead className="bg-navy-50 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Title</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Reviewer</th><th className="px-3 py-2">Publish date</th><th className="px-3 py-2">Updated</th></tr></thead>
            <tbody>{posts.map((p) => <tr key={p.id} className="border-t border-navy-100"><td className="px-3 py-2.5"><Link href={`/admin/content/${p.id}`} className="font-medium text-navy-900 hover:underline">{p.title}</Link><p className="text-xs text-slate-500">{p.category}{p.ai_generated && ' · AI draft'}</p></td><td className="px-3 py-2.5"><Badge tone={tone(p.status)}>{p.status.replace(/_/g, ' ')}</Badge></td><td className="px-3 py-2.5">{p.reviewer_name || '—'}</td><td className="px-3 py-2.5">{fmt(p.published_at)}</td><td className="px-3 py-2.5 text-xs text-slate-500">{fmt(p.updated_at)}</td></tr>)}
              {posts.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-500">No articles yet.</td></tr>}</tbody></table>
        </div>
      </section>
    </div>
  );
}
