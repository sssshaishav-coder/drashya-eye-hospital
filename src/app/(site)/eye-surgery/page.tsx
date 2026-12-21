import { meta } from '@/lib/seo';
import { PageHero, CtaBand } from '@/components/ui';
import { SpecialityIndex } from '@/components/SpecialityIndex';

export const metadata = meta({
  title: 'Eye Surgery in Vadodara – Cataract, LASIK & More | Drashya Eye Hospital',
  description: 'Learn about eye surgery and procedures at Drashya Eye Hospital: phaco cataract surgery, premium lenses, LASIK and other refractive and retinal procedures.',
  path: '/eye-surgery',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Procedures" title="Eye surgery & procedures" intro="What happens before, during and after common eye procedures — so you can plan with confidence." crumbs={[{ name: 'Eye Surgery', path: '/eye-surgery' }]} />
      <SpecialityIndex filter={(s) => s.kind === 'surgery' || s.kind === 'treatment'} />
      <CtaBand />
    </>
  );
}
