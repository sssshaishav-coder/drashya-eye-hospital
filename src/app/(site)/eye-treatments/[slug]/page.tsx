import { notFound } from 'next/navigation';
import { specialities, specialityBySlug } from '@/content/specialities';
import { REVIEW_NOTE } from '@/content/types';
import { meta, faqSchema, medicalPageSchema, serviceSchema } from '@/lib/seo';
import { resolve } from '@/lib/links';
import { site } from '@/lib/site';
import { PageHero, ContactButtons, Faq, UrgentBox, LinkCard, JsonLd, ReviewNote, CtaBand } from '@/components/ui';
import { EnquiryForm } from '@/components/EnquiryForm';

export const dynamicParams = false;
export function generateStaticParams() { return specialities.filter((s) => s.slug !== 'emergency-eye-care').map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = specialityBySlug((await params).slug);
  if (!s) return {};
  return meta({ title: s.metaTitle, description: s.metaDescription, path: `/eye-treatments/${s.slug}` });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const s = specialityBySlug((await params).slug);
  if (!s) notFound();
  const path = `/eye-treatments/${s.slug}`;
  const related = s.related.map(resolve).filter(Boolean) as NonNullable<ReturnType<typeof resolve>>[];
  const schemas: object[] = [
    medicalPageSchema({ name: s.title, path, description: s.metaDescription, about: s.kind === 'disease' ? s.title : undefined }),
    faqSchema(s.faqs),
  ];
  if (s.availability === 'listed' && (s.kind === 'surgery' || s.kind === 'treatment')) schemas.push(serviceSchema({ name: s.title, path, description: s.summary }));
  const wa = s.waMessage || `Hello, I would like to enquire about ${s.title.toLowerCase()} at ${site.name}.`;

  return (
    <>
      <JsonLd data={schemas} />
      <PageHero eyebrow={s.group} title={s.title} intro={s.summary} crumbs={[{ name: 'Eye Treatments', path: '/eye-treatments' }, { name: s.title, path }]}>
        {s.availability === 'unconfirmed' && (
          <p className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">Availability at Drashya is being confirmed — please enquire</p>
        )}
        <ContactButtons wa={wa} cta={s.cta} from={s.title} />
      </PageHero>

      <div className="container-x mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <article className="prose-x min-w-0">
          {s.urgent && <div className="mb-8"><UrgentBox text={s.urgent} /></div>}
          {s.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.body && <p>{sec.body}</p>}
              {sec.bullets && <ul>{sec.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            </section>
          ))}
          <h2>Frequently asked questions</h2>
          <div className="not-prose"><Faq faqs={s.faqs} /></div>
          <ReviewNote text={REVIEW_NOTE} />
        </article>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card"><p className="mb-4 font-display text-xl text-navy-900">{s.cta}</p><EnquiryForm title={s.cta} speciality={s.title} compact /></div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="container-x mt-16">
          <h2 className="h-display text-2xl">Related</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <LinkCard key={r.href} href={r.href} title={r.title} text={r.text} />)}</div>
        </section>
      )}
      <CtaBand wa={wa} />
    </>
  );
}
