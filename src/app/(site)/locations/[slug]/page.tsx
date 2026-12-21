import { notFound } from 'next/navigation';
import Link from 'next/link';
import { localities, localityBySlug } from '@/content/localities';
import { specialities } from '@/content/specialities';
import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero, ContactButtons, LinkCard, CtaBand } from '@/components/ui';
import { PinIcon, ClockIcon, AlertIcon } from '@/components/Icons';

export const dynamicParams = false;
export function generateStaticParams() { return localities.map((l) => ({ slug: l.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const l = localityBySlug((await params).slug);
  if (!l) return {};
  return meta({ title: l.metaTitle, description: l.metaDescription, path: `/locations/${l.slug}` });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const l = localityBySlug((await params).slug);
  if (!l) notFound();
  const focus = l.focus.map((f) => specialities.find((s) => s.slug === f)!).filter(Boolean);
  const dir = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(l.name + ', Vadodara')}&destination=${encodeURIComponent('Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara')}`;
  return (
    <>
      <PageHero eyebrow={`Eye hospital for ${l.name}`} title={`Eye care for ${l.name} residents`} intro={l.notes} crumbs={[{ name: 'Locations', path: '/locations' }, { name: l.name, path: `/locations/${l.slug}` }]}>
        <ContactButtons wa={`Hello, I live in ${l.name} and would like to book an appointment at ${site.name}.`} />
      </PageHero>
      <div className="container-x mt-12 grid gap-6 md:grid-cols-3">
        <div className="card"><PinIcon className="h-6 w-6 text-teal-500" /><h2 className="mt-3 font-display text-xl text-navy-900">Getting here</h2><p className="mt-1 text-sm font-semibold text-slate-700">{l.distance}</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">{l.route.map((r) => <li key={r}>{r}</li>)}</ul>
          <a href={dir} target="_blank" rel="noopener" className="btn-teal mt-4 w-full">Directions from {l.name}</a></div>
        <div className="card"><ClockIcon className="h-6 w-6 text-teal-500" /><h2 className="mt-3 font-display text-xl text-navy-900">Timings</h2><p className="mt-2 text-sm text-slate-600">{site.hours.opd}</p><p className="mt-2 text-sm text-slate-600">Address: {site.address.full}</p></div>
        <div className="card"><AlertIcon className="h-6 w-6 text-red-500" /><h2 className="mt-3 font-display text-xl text-navy-900">Emergencies</h2><p className="mt-2 text-sm text-slate-600">{site.hours.emergency}. Call {site.phone} before you leave so the team is ready. For chemical splash, rinse with clean water for 15–20 minutes first.</p><Link href="/emergency-eye-care" className="mt-3 inline-block text-sm font-semibold text-teal-600">Emergency guidance →</Link></div>
      </div>
      <section className="container-x mt-14">
        <h2 className="h-display text-2xl">Often requested by patients from {l.name}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{focus.map((s) => <LinkCard key={s.slug} href={`/eye-treatments/${s.slug}`} title={s.title} text={s.summary} />)}</div>
        <p className="mt-6 text-sm text-slate-500">Other areas: {localities.filter((x) => x.slug !== l.slug).map((x, i) => <span key={x.slug}>{i > 0 && ' · '}<Link className="hover:text-navy-900" href={`/locations/${x.slug}`}>{x.name}</Link></span>)}</p>
      </section>
      <CtaBand />
    </>
  );
}
