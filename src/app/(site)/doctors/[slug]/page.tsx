import Image from 'next/image';
import { notFound } from 'next/navigation';
import { meta, physicianSchema } from '@/lib/seo';
import { site, doctors } from '@/lib/site';
import { PageHero, ContactButtons, JsonLd, CtaBand } from '@/components/ui';

export const dynamicParams = false;
export function generateStaticParams() { return doctors.map((d) => ({ slug: d.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = doctors.find((x) => x.slug === slug);
  if (!d) return {};
  return meta({
    title: `${d.name}${d.verified ? `, ${d.qualifications}` : ''} – Ophthalmologist in Vadodara | Drashya`,
    description: `${d.name} is ${d.role.toLowerCase()} at ${site.name}, VIP Road, Karelibaug, Vadodara. Book a consultation online or on WhatsApp.`,
    path: `/doctors/${d.slug}`,
    image: d.photo,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = doctors.find((x) => x.slug === slug);
  if (!d) notFound();
  return (
    <>
      <JsonLd data={physicianSchema(d.slug)} />
      <PageHero eyebrow={d.role} title={d.name} intro={d.qualifications} crumbs={[{ name: 'Doctors', path: '/doctors' }, { name: d.name, path: `/doctors/${d.slug}` }]}>
        <ContactButtons wa={`Hello, I would like to book a consultation with ${d.name} at ${site.name}.`} cta={`Book with ${d.name}`} />
      </PageHero>
      <div className="container-x mt-12 grid gap-10 md:grid-cols-[320px_1fr]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-navy-50">
          {d.photo ? <Image src={d.photo} alt={`${d.name}, ${site.name}`} fill sizes="320px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-slate-400">Photograph to be added</div>}
        </div>
        <div className="prose-x">
          <h2>About</h2>
          {d.bio.map((b) => <p key={b}>{b}</p>)}
          {d.interests.length > 0 && (<><h2>Clinical interests</h2><ul>{d.interests.map((i) => <li key={i}>{i}</li>)}</ul></>)}
          <h2>Consultation timings</h2>
          <p>{site.hours.opd}. Please book ahead to confirm the doctor’s availability.</p>
          {!d.verified && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Profile details are awaiting verification and will be updated shortly.</p>}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
