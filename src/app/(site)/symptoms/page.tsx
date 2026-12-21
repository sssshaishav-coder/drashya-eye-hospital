import { meta } from '@/lib/seo';
import { symptoms } from '@/content/symptoms';
import { PageHero, LinkCard, CtaBand, UrgentBox } from '@/components/ui';

export const metadata = meta({
  title: 'Eye Symptom Guide – What Your Symptoms May Mean | Drashya Eye Hospital',
  description: 'Blurred vision, red eyes, floaters, eye pain or headaches? Patient-friendly symptom guides with warning signs that need urgent eye care in Vadodara.',
  path: '/symptoms',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Symptom guide" title="What are your eyes telling you?" intro="These guides explain what a symptom may indicate and when to see an ophthalmologist. They cannot diagnose you — an eye examination is needed for that." crumbs={[{ name: 'Symptoms', path: '/symptoms' }]} />
      <div className="container-x mt-10"><UrgentBox text="Sudden loss of vision, a chemical splash, an eye injury, sudden severe eye pain, or a curtain over your vision needs emergency care — call the hospital now." /></div>
      <div className="container-x mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {symptoms.map((s) => <LinkCard key={s.slug} href={`/symptoms/${s.slug}`} title={s.title} text={s.intro} />)}
      </div>
      <CtaBand />
    </>
  );
}
