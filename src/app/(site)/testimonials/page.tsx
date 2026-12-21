import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { db } from '@/lib/supabase';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Patient Stories & Reviews – Drashya Eye Hospital, Vadodara',
  description: 'Read genuine patient experiences at Drashya Eye Hospital, shared with written consent, and see our public Google reviews.',
  path: '/testimonials',
});
export const revalidate = 600;

type T = { id: string; patient_display_name: string; treatment: string | null; story: string };

export default async function Page() {
  const c = db();
  const { data } = c ? await c.from('testimonials').select('id,patient_display_name,treatment,story').eq('consent_on_file', true).eq('published', true).order('created_at', { ascending: false }) : { data: null };
  const list = (data as T[] | null) || [];
  const gReviews = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Drashya Eye Hospital Vadodara')}`;
  return (
    <>
      <PageHero eyebrow="Patient stories" title="Experiences shared by our patients" intro="Only genuine testimonials, published with the patient’s written consent. We never pay or offer incentives for reviews." crumbs={[{ name: 'Testimonials', path: '/testimonials' }]}>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={gReviews} target="_blank" rel="noopener" className="btn-primary">Read our Google reviews</a>
          {site.address.reviewUrl && <a href={site.address.reviewUrl} target="_blank" rel="noopener" className="btn-ghost">Leave a Google review</a>}
        </div>
      </PageHero>
      <div className="container-x mt-12">
        {list.length === 0 ? (
          <div className="card mx-auto max-w-xl text-center"><p className="font-display text-xl text-navy-900">Patient stories are on their way</p><p className="mt-2 text-sm text-slate-600">We are collecting consented testimonials. Meanwhile, you can read public reviews of {site.name} on Google.</p></div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">{list.map((t) => (
            <figure key={t.id} className="card"><blockquote className="leading-relaxed text-slate-700">“{t.story}”</blockquote><figcaption className="mt-4 text-sm font-semibold text-navy-900">{t.patient_display_name}{t.treatment && <span className="font-normal text-slate-500"> · {t.treatment}</span>}</figcaption></figure>
          ))}</div>
        )}
      </div>
      <CtaBand />
    </>
  );
}
