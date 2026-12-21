import { meta, faqSchema } from '@/lib/seo';
import { site } from '@/lib/site';
import { specialities } from '@/content/specialities';
import { PageHero, Faq, JsonLd, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Eye Care FAQs – Appointments, Surgery, Insurance | Drashya Eye Hospital',
  description: 'Answers to common questions about appointments, eye examinations, cataract and LASIK surgery, insurance and emergencies at Drashya Eye Hospital, Vadodara.',
  path: '/faq',
});

const general = [
  { q: 'What are your OPD timings?', a: `${site.hours.opd}. ${site.hours.emergency}.` },
  { q: 'Where exactly is the hospital?', a: `${site.address.full}, on the 1st floor of the building beside SBI.` },
  { q: 'How do I book an appointment?', a: `Book online, WhatsApp us, or call ${site.phone} / ${site.phoneAlt}. Reception will confirm your time.` },
  { q: 'How long does an eye check-up take?', a: 'Usually 45–90 minutes, longer if dilating drops are needed. Bring your glasses and old reports.' },
  { q: 'Can I drive after my eye check-up?', a: 'If your pupils are dilated, near vision and glare sensitivity can last 3–6 hours. Avoid driving yourself home.' },
  { q: 'Do you offer cashless treatment?', a: 'We are a V.M.C.-approved hospital for eligible VMC employees. Cashless for other insurers depends on your insurer, policy and pre-authorisation.' },
];

export default function Page() {
  const groups = [
    { title: 'Visiting the hospital', faqs: general },
    { title: 'Cataract', faqs: specialities.filter((s) => s.group === 'Cataract').flatMap((s) => s.faqs) },
    { title: 'LASIK & vision correction', faqs: specialities.filter((s) => s.group === 'Refractive').flatMap((s) => s.faqs).slice(0, 6) },
    { title: 'Glaucoma & retina', faqs: specialities.filter((s) => s.group === 'Glaucoma' || s.group === 'Retina').flatMap((s) => s.faqs).slice(0, 8) },
    { title: 'Children’s eyes', faqs: specialities.filter((s) => s.group === 'Paediatric & Squint').flatMap((s) => s.faqs) },
  ];
  return (
    <>
      <JsonLd data={faqSchema(groups.flatMap((g) => g.faqs))} />
      <PageHero eyebrow="FAQs" title="Frequently asked questions" crumbs={[{ name: 'FAQ', path: '/faq' }]} />
      <div className="container-x mt-12 max-w-3xl space-y-12">
        {groups.map((g) => <section key={g.title}><h2 className="h-display mb-4 text-2xl">{g.title}</h2><Faq faqs={g.faqs} /></section>)}
      </div>
      <CtaBand />
    </>
  );
}
