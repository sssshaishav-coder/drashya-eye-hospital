import Image from 'next/image';
import { meta } from '@/lib/seo';
import { equipment } from '@/content/equipment';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Eye Care Technology & Equipment | Drashya Eye Hospital Vadodara',
  description: 'Slit lamps, autorefractometers, applanation tonometry, A-scan biometry and phaco system at Drashya Eye Hospital — what each is used for.',
  path: '/technology',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Technology" title="The equipment behind your eye examination" intro="What each instrument does, which test it helps perform, and who typically needs it." crumbs={[{ name: 'Technology', path: '/technology' }]} />
      <div className="container-x mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5 sm:grid-cols-2">
          {equipment.map((e, i) => (
            <article key={i} className="card">
              <p className="eyebrow">{e.maker}</p>
              <h2 className="mt-1 font-display text-xl text-navy-900">{e.name}</h2>
              <dl className="mt-3 space-y-2 text-sm text-slate-600">
                <div><dt className="font-semibold text-navy-900">What it does</dt><dd>{e.use}</dd></div>
                <div><dt className="font-semibold text-navy-900">Test it helps perform</dt><dd>{e.exam}</dd></div>
                <div><dt className="font-semibold text-navy-900">Who may need it</dt><dd>{e.who}</dd></div>
              </dl>
              {!e.verified && <p className="mt-3 text-[11px] text-slate-400">Model details pending hospital verification</p>}
            </article>
          ))}
        </div>
        <aside className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-3xl"><Image src="/images/facilities-collage.webp" alt="Examination rooms, refraction unit and minor procedure room at Drashya Eye Hospital" fill sizes="360px" className="object-cover" /></div>
          <p className="text-sm text-slate-500">Genuine photographs of Drashya’s examination and procedure areas. More equipment photographs will be added.</p>
        </aside>
      </div>
      <CtaBand />
    </>
  );
}
