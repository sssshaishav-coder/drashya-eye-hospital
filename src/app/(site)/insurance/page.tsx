import { meta, faqSchema } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero, Faq, JsonLd, CtaBand } from '@/components/ui';
import { EnquiryForm } from '@/components/EnquiryForm';
import { ShieldIcon } from '@/components/Icons';

export const metadata = meta({
  title: 'Insurance, Mediclaim & Cashless Eye Treatment in Vadodara | Drashya',
  description: 'V.M.C.-approved hospital with cashless facility for eligible VMC employees. Mediclaim and TPA assistance for cataract and eye surgery. Check your eligibility.',
  path: '/insurance',
});

// Editable from admin → Insurance. Only add names after written confirmation of the tie-up.
const categories = [
  { title: 'VMC employee cashless facility', status: 'Confirmed', body: site.cashless.vmc.note },
  { title: 'Government schemes', status: 'Being verified', body: 'Details of empanelment under government health schemes will be listed here once confirmed.' },
  { title: 'Private insurance companies', status: 'Being verified', body: 'The list of insurers with cashless arrangements is being verified against the hospital’s current agreements.' },
  { title: 'TPAs (Third-Party Administrators)', status: 'Being verified', body: 'TPA tie-ups will be listed after verification. Reimbursement claims are supported with documentation from the hospital.' },
];

const faqs = [
  { q: 'Is cataract surgery covered by health insurance?', a: 'Most health policies cover cataract surgery, often with a waiting period and sub-limits for lens cost. Check your policy document or ask our desk.' },
  { q: 'What do I need for cashless approval?', a: 'Usually your policy/e-card, photo ID, and the doctor’s advice. The hospital sends a pre-authorisation request; the insurer or TPA decides approval and the approved amount.' },
  { q: 'What if cashless is not approved?', a: 'You may still be able to claim reimbursement after treatment by submitting bills and reports to your insurer. Our team can guide you on documents.' },
  { q: 'Who is eligible for the VMC cashless facility?', a: 'Eligible Vadodara Municipal Corporation employees and beneficiaries as per VMC rules. Please bring your VMC ID/authorisation; the desk will confirm eligibility.' },
];

export default function Page() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageHero eyebrow="Insurance & cashless" title="Insurance, mediclaim and cashless facilities" intro="We help you understand your coverage before treatment. Cashless approval and coverage always depend on your insurer, your policy terms and pre-authorisation." crumbs={[{ name: 'Insurance', path: '/insurance' }]} />
      <div className="container-x mt-12 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div>
          <div className="grid gap-5 sm:grid-cols-2">
            {categories.map((c) => (
              <div key={c.title} className="card">
                <ShieldIcon className="h-6 w-6 text-teal-500" />
                <h2 className="mt-3 font-display text-xl text-navy-900">{c.title}</h2>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${c.status === 'Confirmed' ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-800'}`}>{c.status}</span>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{c.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-xl bg-navy-50 p-4 text-sm text-slate-700"><strong>Please note:</strong> We do not promise universal cashless coverage. Final approval, approved amount and any co-payment are decided by your insurer or TPA.</p>
          <h2 className="h-display mt-12 text-2xl">Common questions</h2>
          <div className="mt-5"><Faq faqs={faqs} /></div>
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start"><div className="card"><p className="mb-4 font-display text-xl text-navy-900">Check Your Insurance Eligibility</p><EnquiryForm kind="insurance" title="Check Eligibility" compact /></div></aside>
      </div>
      <CtaBand wa={`Hello, I would like to check insurance / cashless eligibility at ${site.name}.`} />
    </>
  );
}
