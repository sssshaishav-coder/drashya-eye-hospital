import { notFound } from 'next/navigation';
import { symptoms, symptomBySlug } from '@/content/symptoms';
import { REVIEW_NOTE } from '@/content/types';
import { meta, faqSchema, medicalPageSchema } from '@/lib/seo';
import { resolve } from '@/lib/links';
import { site } from '@/lib/site';
import { PageHero, ContactButtons, Faq, UrgentBox, LinkCard, JsonLd, ReviewNote, CtaBand } from '@/components/ui';
import { EnquiryForm } from '@/components/EnquiryForm';

export const dynamicParams = false;
export function generateStaticParams() { return symptoms.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = symptomBySlug((await params).slug);
  if (!s) return {};
  return meta({ title: s.metaTitle, description: s.metaDescription, path: `/symptoms/${s.slug}` });
}

const List = ({ items }: { items: string[] }) => <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const s = symptomBySlug((await params).slug);
  if (!s) notFound();
  const path = `/symptoms/${s.slug}`;
  const related = s.related.map(resolve).filter(Boolean) as NonNullable<ReturnType<typeof resolve>>[];
  const wa = `Hello, I have ${s.title.toLowerCase()} and would like to book an eye examination at ${site.name}.`;
  return (
    <>
      <JsonLd data={[medicalPageSchema({ name: s.title, path, description: s.metaDescription }), faqSchema(s.faqs)]} />
      <PageHero eyebrow="Symptom guide" title={s.title} intro={s.intro} crumbs={[{ name: 'Symptoms', path: '/symptoms' }, { name: s.title, path }]}>
        <ContactButtons wa={wa} cta="Book an Eye Examination" from={s.title} />
      </PageHero>
      <div className="container-x mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <article className="prose-x min-w-0">
          <div className="mb-8"><UrgentBox text={`Seek urgent care if you notice: ${s.urgentSigns.join('; ')}.`} /></div>
          <h2>What it may indicate</h2><List items={s.mayIndicate} />
          <h2>Common possible causes</h2><List items={s.causes} />
          <h2>When to consult an ophthalmologist</h2><List items={s.whenToConsult} />
          <h2>Investigations that may be needed</h2><List items={s.investigations} />
          <h2>Treatment options</h2><p>{s.treatments}</p>
          <h2>Frequently asked questions</h2>
          <div className="not-prose"><Faq faqs={s.faqs} /></div>
          <ReviewNote text={`${REVIEW_NOTE} A symptom page cannot tell you what is causing your symptoms — only an eye examination can.`} />
        </article>
        <aside className="lg:sticky lg:top-28 lg:self-start"><div className="card"><p className="mb-4 font-display text-xl text-navy-900">Book an Eye Examination</p><EnquiryForm title="Book an Eye Examination" speciality={`Symptom: ${s.title}`} compact /></div></aside>
      </div>
      <section className="container-x mt-16">
        <h2 className="h-display text-2xl">Related conditions</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <LinkCard key={r.href} href={r.href} title={r.title} text={r.text} />)}</div>
      </section>
      <CtaBand wa={wa} />
    </>
  );
}
