import { meta } from '@/lib/seo';
import { PageHero, CtaBand } from '@/components/ui';
import { SpecialityIndex } from '@/components/SpecialityIndex';

export const metadata = meta({
  title: 'Eye Treatments in Vadodara – Cataract, LASIK, Retina, Glaucoma | Drashya',
  description: 'All eye treatments and services at Drashya Eye Hospital, Karelibaug: cataract, refractive surgery, glaucoma, retina, cornea, children’s eye care and emergencies.',
  path: '/eye-treatments',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Treatments & services" title="Eye treatments at Drashya" intro="Explore conditions, investigations, treatments and surgery. Each guide explains what to expect and when to see an ophthalmologist." crumbs={[{ name: 'Eye Treatments', path: '/eye-treatments' }]} />
      <SpecialityIndex />
      <CtaBand />
    </>
  );
}
