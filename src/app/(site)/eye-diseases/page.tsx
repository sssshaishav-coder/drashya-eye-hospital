import { meta } from '@/lib/seo';
import { PageHero, CtaBand } from '@/components/ui';
import { SpecialityIndex } from '@/components/SpecialityIndex';

export const metadata = meta({
  title: 'Eye Diseases A–Z – Symptoms, Causes & Care | Drashya Eye Hospital Vadodara',
  description: 'Understand common eye diseases — cataract, glaucoma, diabetic retinopathy, dry eye, myopia, squint and more — with patient-friendly guides.',
  path: '/eye-diseases',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Patient guides" title="Eye diseases explained" intro="Clear, practical information about common eye conditions, their warning signs and how they are evaluated." crumbs={[{ name: 'Eye Diseases', path: '/eye-diseases' }]} />
      <SpecialityIndex filter={(s) => s.kind === 'disease'} />
      <CtaBand />
    </>
  );
}
