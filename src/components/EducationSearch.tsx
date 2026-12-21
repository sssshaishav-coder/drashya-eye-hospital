'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';

export type EduItem = { title: string; href: string; text: string; section: string };

export function EducationSearch({ items, sections }: { items: EduItem[]; sections: string[] }) {
  const [q, setQ] = useState('');
  const [sec, setSec] = useState('All');
  const list = useMemo(() => {
    const t = q.toLowerCase().trim();
    return items.filter((i) => (sec === 'All' || i.section === sec) && (!t || (i.title + ' ' + i.text).toLowerCase().includes(t)));
  }, [q, sec, items]);
  return (
    <div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search e.g. cataract, floaters, screen time…" className="field !rounded-full !py-3.5" aria-label="Search patient education" />
      <div className="mt-4 flex flex-wrap gap-2">
        {['All', ...sections].map((s) => <button key={s} onClick={() => setSec(s)} className={`rounded-full px-3.5 py-1.5 text-sm ${sec === s ? 'bg-navy-800 text-white' : 'bg-navy-50 text-navy-800 hover:bg-navy-100'}`}>{s}</button>)}
      </div>
      <p className="mt-4 text-sm text-slate-500">{list.length} guides</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <Link key={i.href} href={i.href} className="card hover:border-teal-200">
            <span className="eyebrow">{i.section}</span>
            <span className="mt-1 block font-display text-lg text-navy-900">{i.title}</span>
            <span className="mt-2 line-clamp-3 block text-sm text-slate-600">{i.text}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
