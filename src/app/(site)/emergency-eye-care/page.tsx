import { meta, faqSchema, medicalPageSchema } from '@/lib/seo';
import { site, telLink, waLink } from '@/lib/site';
import { specialityBySlug } from '@/content/specialities';
import { PageHero, Faq, JsonLd } from '@/components/ui';
import { PhoneIcon, WhatsAppIcon, PinIcon } from '@/components/Icons';

const s = specialityBySlug('emergency-eye-care')!;
export const metadata = meta({ title: s.metaTitle, description: s.metaDescription, path: '/emergency-eye-care' });

export default function Page() {
  return (
    <>
      <JsonLd data={[medicalPageSchema({ name: s.title, path: '/emergency-eye-care', description: s.metaDescription }), faqSchema(s.faqs)]} />
      <PageHero eyebrow="24×7" title="Emergency eye care" intro="Quick action can save sight. Call the hospital on your way so our team is ready." crumbs={[{ name: 'Emergency Eye Care', path: '/emergency-eye-care' }]}>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={telLink()} className="btn bg-red-600 text-white hover:bg-red-700"><PhoneIcon /> Call {site.phone}</a>
          <a href={telLink(site.phoneAlt)} className="btn-ghost"><PhoneIcon /> {site.phoneAlt}</a>
          <a href={waLink('URGENT: I have an eye emergency and need help at Drashya Eye Hospital.')} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white"><WhatsAppIcon /> WhatsApp</a>
          <a href={site.address.mapsUrl} target="_blank" rel="noopener" className="btn-ghost"><PinIcon /> Directions</a>
        </div>
      </PageHero>
      <div className="container-x mt-12 grid gap-6 md:grid-cols-3">
        <div className="card border-red-200 bg-red-50/60 md:col-span-3">
          <h2 className="font-display text-2xl text-red-900">Chemical splash? Rinse first.</h2>
          <p className="mt-2 text-red-900">Hold the eye open under clean running water for at least 15–20 minutes, then come in immediately. Bring the chemical’s container or name if you can.</p>
        </div>
        {s.sections.map((sec) => (
          <div key={sec.heading} className="card md:col-span-3 lg:col-span-1">
            <h2 className="font-display text-xl text-navy-900">{sec.heading}</h2>
            {sec.body && <p className="mt-2 text-sm text-slate-600">{sec.body}</p>}
            {sec.bullets && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{sec.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          </div>
        ))}
        <div className="card"><h2 className="font-display text-xl text-navy-900">Do not</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600"><li>Rub or press the eye</li><li>Remove an object stuck in the eye</li><li>Use old or borrowed eye drops</li></ul></div>
      </div>
      <div className="container-x mt-12 max-w-3xl"><Faq faqs={s.faqs} /><p className="mt-4 text-sm text-slate-500">National ambulance: 108. If you cannot reach us quickly, go to the nearest emergency department.</p></div>
    </>
  );
}
