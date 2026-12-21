import Image from 'next/image';
import Link from 'next/link';
import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Facilities – Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara',
  description: 'Examination rooms, diagnostics, procedure area and patient waiting areas at Drashya Eye Hospital. 1st floor, beside SBI, VIP Road, Karelibaug.',
  path: '/facilities',
});

const photos = [
  { src: '/images/building-front.webp', alt: 'Hospital building on VIP Road with Drashya Eye Hospital signage', cap: 'Our building on VIP Road — hospital on the 1st floor' },
  { src: '/images/facilities-collage.webp', alt: 'Procedure room, consultation room, examination unit, reception and corridor', cap: 'Examination, consultation and procedure areas' },
  { src: '/images/waiting-reception.webp', alt: 'Waiting area beside reception', cap: 'Reception and waiting area' },
  { src: '/images/building-entrance.webp', alt: 'Building entrance with V.M.C. approved hospital board', cap: 'Entrance — V.M.C.-approved hospital' },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Facilities" title="Our hospital" intro={`Located at ${site.address.full}.`} crumbs={[{ name: 'Facilities', path: '/facilities' }]} />
      <div className="container-x mt-12 grid gap-6 sm:grid-cols-2">
        {photos.map((p) => (
          <figure key={p.src}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-navy-50"><Image src={p.src} alt={p.alt} fill sizes="(min-width:640px) 45vw, 90vw" className="object-cover" /></div>
            <figcaption className="mt-2 text-sm text-slate-600">{p.cap}</figcaption>
          </figure>
        ))}
      </div>
      <div className="container-x mt-12 grid gap-5 md:grid-cols-3">
        {[
          ['Diagnostics', 'Refraction, slit-lamp examination, tonometry and biometry.', '/technology'],
          ['Surgery', 'Cataract (phacoemulsification) and refractive procedures.', '/eye-surgery'],
          ['Emergency', '24×7 emergency eye care for injuries and sudden vision problems.', '/emergency-eye-care'],
        ].map(([t, d, h]) => <Link key={t} href={h} className="card hover:border-teal-200"><p className="font-display text-xl text-navy-900">{t}</p><p className="mt-2 text-sm text-slate-600">{d}</p></Link>)}
      </div>
      <CtaBand />
    </>
  );
}
