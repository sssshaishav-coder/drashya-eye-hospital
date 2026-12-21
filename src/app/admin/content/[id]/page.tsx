'use client';
import { use, useEffect, useState } from 'react';
import { useAdmin, Badge, fmt } from '@/components/AdminShell';

type Post = { id: string; slug: string; title: string; excerpt: string; body_md: string; category: string; meta_title?: string; meta_description?: string; faqs: { q: string; a: string }[]; internal_links?: { anchor: string; href: string }[]; image_suggestions?: { description: string; alt_text: string }[]; social_captions?: Record<string, string>; review_notes?: string; status: string; reviewer_name?: string; reviewed_at?: string; published_at?: string; ai_generated: boolean };
const CATS = ['Cataract Awareness', 'Retina Awareness', 'Diabetic Eye Care', 'Glaucoma Awareness', 'LASIK and Vision Correction', "Children's Eye Health", 'Eye Health for Senior Citizens', 'Computer and Mobile Screen Eye Care', 'Common Eye Symptoms', 'Eye Surgery Education', 'Seasonal Eye Care', 'Frequently Asked Eye Questions'];

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { api, me } = useAdmin();
  const [p, setP] = useState<Post | null>(null);
  const [msg, setMsg] = useState('');
  const [when, setWhen] = useState('');
  useEffect(() => { api<{ post: Post }>(`posts/${id}`).then((j) => setP(j.post)).catch((e) => setMsg(e.message)); }, [api, id]);
  if (!p) return <p className="text-slate-500">{msg || 'Loading…'}</p>;
  const set = (k: keyof Post, v: unknown) => setP({ ...p, [k]: v });
  const save = async (transition?: string) => {
    setMsg('Saving…');
    try {
      const body: Record<string, unknown> = { title: p.title, slug: p.slug, excerpt: p.excerpt, body_md: p.body_md, category: p.category, meta_title: p.meta_title, meta_description: p.meta_description, faqs: p.faqs, review_notes: p.review_notes, social_captions: p.social_captions };
      if (transition) { body.transition = transition; if (when) body.publish_at = new Date(when).toISOString(); }
      const j = await api<{ status?: string }>(`posts/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      if (j.status) setP({ ...p, status: j.status });
      setMsg(transition ? `Done — status: ${j.status}` : 'Saved');
    } catch (e) { setMsg((e as Error).message); }
  };
  const reviewer = me?.staff.is_clinical_reviewer;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="flex items-center gap-3"><Badge tone={p.status === 'published' ? 'teal' : 'amber'}>{p.status.replace(/_/g, ' ')}</Badge>{p.ai_generated && <Badge tone="slate">AI draft — needs clinical review</Badge>}</div>
        <input value={p.title} onChange={(e) => set('title', e.target.value)} className="field font-display !text-2xl" />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-slate-500">Slug<input value={p.slug} onChange={(e) => set('slug', e.target.value)} className="field mt-1 !py-2 text-sm" /></label>
          <label className="text-xs text-slate-500">Category<select value={p.category} onChange={(e) => set('category', e.target.value)} className="field mt-1 !py-2 text-sm">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="text-xs text-slate-500">Meta title ({p.meta_title?.length || 0}/60)<input value={p.meta_title || ''} onChange={(e) => set('meta_title', e.target.value)} className="field mt-1 !py-2 text-sm" /></label>
          <label className="text-xs text-slate-500">Meta description ({p.meta_description?.length || 0}/160)<input value={p.meta_description || ''} onChange={(e) => set('meta_description', e.target.value)} className="field mt-1 !py-2 text-sm" /></label>
        </div>
        <label className="block text-xs text-slate-500">Excerpt<textarea value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} rows={2} className="field mt-1 text-sm" /></label>
        <label className="block text-xs text-slate-500">Article (Markdown: ## headings, - bullets, **bold**, [link](/path))<textarea value={p.body_md} onChange={(e) => set('body_md', e.target.value)} rows={24} className="field mt-1 font-mono text-[13px]" /></label>
        <div><p className="text-xs text-slate-500">FAQs (shown on page and in FAQ schema)</p>
          {(p.faqs || []).map((f, i) => <div key={i} className="mt-2 grid gap-1"><input value={f.q} onChange={(e) => { const x = [...p.faqs]; x[i] = { ...f, q: e.target.value }; set('faqs', x); }} className="field !py-2 text-sm font-medium" /><textarea value={f.a} onChange={(e) => { const x = [...p.faqs]; x[i] = { ...f, a: e.target.value }; set('faqs', x); }} rows={2} className="field text-sm" /></div>)}
          <button onClick={() => set('faqs', [...(p.faqs || []), { q: '', a: '' }])} className="mt-2 text-xs font-semibold text-teal-700">+ Add FAQ</button></div>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="card space-y-3 text-sm">
          <p className="font-semibold text-navy-900">Workflow</p>
          <button onClick={() => save()} disabled={me?.demo} className="btn-ghost w-full !py-2">Save draft</button>
          {['draft', 'changes_requested'].includes(p.status) && <button onClick={() => save('submit')} className="btn-primary w-full !py-2">Submit for clinical review</button>}
          {['in_review', 'approved'].includes(p.status) && (reviewer ? (
            <div className="space-y-2 rounded-xl bg-teal-50 p-3">
              <p className="text-xs text-teal-900">As clinical reviewer, you confirm the medical content is accurate and appropriate.</p>
              <label className="block text-xs text-slate-600">Publish at (blank = now)<input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="field mt-1 !py-2" /></label>
              <button onClick={() => save('approve')} className="btn-teal w-full !py-2">Approve & {when ? 'schedule' : 'publish'}</button>
              <button onClick={() => save('request_changes')} className="w-full text-xs font-semibold text-red-700">Request changes</button>
            </div>) : <p className="text-xs text-amber-800">Awaiting review by an authorised ophthalmologist.</p>)}
          {p.status === 'published' && <a href={`/blog/${p.slug}`} target="_blank" className="block text-center text-xs font-semibold text-teal-700">View live →</a>}
          <p className="text-xs text-slate-500">Reviewer: {p.reviewer_name || '—'} · {fmt(p.reviewed_at)}<br />Publish date: {fmt(p.published_at)}</p>
          {msg && <p className="text-xs text-slate-600">{msg}</p>}
        </div>
        {p.review_notes && <div className="card text-sm"><p className="font-semibold text-navy-900">Points for the clinical reviewer</p><pre className="mt-2 whitespace-pre-wrap font-sans text-xs text-slate-600">{p.review_notes}</pre></div>}
        {!!p.internal_links?.length && <div className="card text-sm"><p className="font-semibold text-navy-900">Suggested internal links</p><ul className="mt-2 space-y-1 text-xs">{p.internal_links.map((l) => <li key={l.href}>{l.anchor} → <code>{l.href}</code></li>)}</ul></div>}
        {!!p.image_suggestions?.length && <div className="card text-sm"><p className="font-semibold text-navy-900">Image suggestions</p><ul className="mt-2 space-y-2 text-xs text-slate-600">{p.image_suggestions.map((i, k) => <li key={k}>{i.description}<br /><span className="text-slate-400">alt: {i.alt_text}</span></li>)}</ul></div>}
        {p.social_captions && Object.keys(p.social_captions).length > 0 && <div className="card text-sm"><p className="font-semibold text-navy-900">Social media drafts</p>{Object.entries(p.social_captions).map(([k, v]) => <div key={k} className="mt-3"><p className="text-xs font-semibold capitalize text-slate-500">{k}</p><p className="mt-1 whitespace-pre-wrap rounded-lg bg-navy-50 p-2 text-xs">{v}</p><button onClick={() => navigator.clipboard.writeText(v)} className="mt-1 text-xs font-semibold text-teal-700">Copy</button></div>)}</div>}
      </aside>
    </div>
  );
}
