import { notFound } from 'next/navigation';
import { meta, faqSchema } from '@/lib/seo';
import { site } from '@/lib/site';
import { postBySlug } from '@/lib/posts';
import { md } from '@/lib/markdown';
import { PageHero, Faq, JsonLd, CtaBand, ContactButtons } from '@/components/ui';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await postBySlug((await params).slug);
  if (!p) return {};
  return meta({ title: p.meta_title || `${p.title} | Drashya Eye Hospital`, description: p.meta_description || p.excerpt, path: `/blog/${p.slug}`, image: p.cover_image || undefined });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await postBySlug((await params).slug);
  if (!p) notFound();
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt,
    datePublished: p.published_at, url: `${site.url}/blog/${p.slug}`,
    publisher: { '@id': `${site.url}/#hospital` },
    ...(p.reviewer_name ? { reviewedBy: { '@type': 'Person', name: p.reviewer_name } } : {}),
  };
  return (
    <>
      <JsonLd data={p.faqs?.length ? [schema, faqSchema(p.faqs)] : schema} />
      <PageHero eyebrow={p.category} title={p.title} intro={p.excerpt} crumbs={[{ name: 'Blog', path: '/blog' }, { name: p.title, path: `/blog/${p.slug}` }]}>
        <p className="mt-4 text-sm text-slate-500">{p.reviewer_name && <>Medically reviewed by <strong className="text-navy-900">{p.reviewer_name}</strong> · </>}{new Date(p.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </PageHero>
      <article className="container-x mt-10 max-w-3xl">
        <div className="prose-x" dangerouslySetInnerHTML={{ __html: md(p.body_md) }} />
        {p.faqs && p.faqs.length > 0 && (<><h2 className="h-display mt-10 text-2xl">FAQs</h2><div className="mt-4"><Faq faqs={p.faqs} /></div></>)}
        <div className="card mt-10"><p className="font-display text-xl text-navy-900">Have a question about your eyes?</p><ContactButtons wa={`Hello, I read "${p.title}" and would like to book a consultation at ${site.name}.`} /></div>
      </article>
      <CtaBand />
    </>
  );
}
