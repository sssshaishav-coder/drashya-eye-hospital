import Image from 'next/image';
import Link from 'next/link';
import { meta } from '@/lib/seo';
import { doctors } from '@/lib/site';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Our Eye Doctor – Dr. Kuntal Shah, Ophthalmologist | Drashya Eye Hospital, Vadodara',
  description: 'Meet Dr. Kuntal Shah (MBBS, D.O., DNB), lead ophthalmologist at Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara.',
  path: '/doctors',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Our doctor" title="An ophthalmologist you can talk to" crumbs={[{ name: 'Our Doctor', path: '/doctors' }]} />
      <div className="container-x mt-12 grid gap-6 md:grid-cols-2">
        {doctors.map((d) => (
          <Link key={d.slug} href={`/doctors/${d.slug}`} className="card group flex flex-col gap-5 hover:border-teal-200 sm:flex-row">
            <div className="relative h-56 w-full shrink-0 overflow-hidden rounded-2xl bg-navy-50 sm:h-44 sm:w-36">
              {d.photo ? <Image src={d.photo} alt={d.name} fill sizes="200px" className="object-cover object-[50%_40%]" /> : <div className="flex h-full items-center justify-center text-xs text-slate-400">Photo to be added</div>}
            </div>
            <div>
              <p className="eyebrow">{d.role}</p>
              <h2 className="mt-1 font-display text-2xl text-navy-900">{d.name}</h2>
              <p className={`text-sm ${d.verified ? 'text-teal-700' : 'text-amber-700'}`}>{d.qualifications}</p>
              <p className="mt-3 text-sm text-slate-600">{d.bio[0]}</p>
            </div>
          </Link>
        ))}
      </div>
      <CtaBand />
    </>
  );
}
