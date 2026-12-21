import Link from 'next/link';
import { site, telLink, waLink } from '@/lib/site';
import { breadcrumbSchema } from '@/lib/seo';
import { WhatsAppIcon, PhoneIcon, CalendarIcon, PinIcon, AlertIcon, ArrowIcon } from './Icons';

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: 'Home', path: '/' }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbSchema(all)} />
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={it.path} className="flex items-center gap-1.5">
              {i < all.length - 1 ? <Link href={it.path} className="hover:text-navy-800">{it.name}</Link> : <span aria-current="page" className="text-navy-800">{it.name}</span>}
              {i < all.length - 1 && <span aria-hidden>/</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function PageHero({ eyebrow, title, intro, crumbs, children }: { eyebrow?: string; title: string; intro?: string; crumbs: { name: string; path: string }[]; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-navy-100/60 bg-gradient-to-b from-navy-50/70 to-white">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-100/50 blur-3xl" />
      <div className="container-x relative py-10 sm:py-14">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
        <h1 className="h-display mt-2 max-w-3xl text-4xl leading-[1.1] sm:text-5xl fade-up">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function ContactButtons({ wa, cta = 'Book Appointment', from }: { wa: string; cta?: string; from?: string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link href={`/book-appointment${from ? `?for=${encodeURIComponent(from)}` : ''}`} className="btn-primary"><CalendarIcon /> {cta}</Link>
      <a href={waLink(wa)} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white hover:bg-[#1fb757]"><WhatsAppIcon /> WhatsApp</a>
      <a href={telLink()} className="btn-ghost"><PhoneIcon /> Call {site.phone}</a>
    </div>
  );
}

export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-navy-100 rounded-2xl border border-navy-100">
      {faqs.map((f) => (
        <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer items-start justify-between gap-4 font-medium text-navy-900">
            {f.q}<span className="mt-1 text-teal-500 transition-transform group-open:rotate-45" aria-hidden>+</span>
          </summary>
          <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function UrgentBox({ text }: { text: string }) {
  return (
    <div role="note" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
      <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
      <div><p className="font-semibold">When it is urgent</p><p className="mt-1">{text}</p>
        <a href={telLink()} className="mt-2 inline-flex font-semibold underline">24×7 emergency: {site.phone}</a></div>
    </div>
  );
}

export function CtaBand({ title = 'Talk to our team', text = 'Book a consultation, ask a question on WhatsApp, or get directions to VIP Road, Karelibaug.', wa = `Hello, I would like to enquire at ${site.name}.` }: { title?: string; text?: string; wa?: string }) {
  return (
    <section className="container-x mt-20">
      <div className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-12">
        <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-500/30 blur-3xl" />
        <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-3xl">{title}</h2>
            <p className="mt-3 text-navy-100">{text}</p>
            <p className="mt-3 text-sm text-teal-100">OPD {site.hours.opd} · {site.hours.emergency}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/book-appointment" className="btn bg-white text-navy-900 hover:bg-teal-50"><CalendarIcon /> Book</Link>
            <a href={waLink(wa)} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white"><WhatsAppIcon /> WhatsApp</a>
            <a href={site.address.mapsUrl} target="_blank" rel="noopener" className="btn border border-white/30 text-white hover:bg-white/10"><PinIcon /> Directions</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LinkCard({ href, title, text, tag }: { href: string; title: string; text?: string; tag?: string }) {
  return (
    <Link href={href} className="group card flex flex-col transition-all hover:-translate-y-0.5 hover:border-teal-200">
      {tag && <span className="eyebrow mb-2">{tag}</span>}
      <span className="font-display text-lg text-navy-900">{title}</span>
      {text && <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{text}</span>}
      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-teal-600">Learn more <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}

export function ReviewNote({ text }: { text: string }) {
  return <p className="mt-10 rounded-xl bg-navy-50 p-4 text-xs leading-relaxed text-slate-600">{text}</p>;
}
