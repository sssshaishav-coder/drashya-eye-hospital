import Link from 'next/link';
import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero } from '@/components/ui';
import { ReferralForm } from '@/components/ReferralForm';

export const metadata = meta({
  title: 'Refer a Patient to Drashya Eye Hospital – For Doctors & Optometrists, Vadodara',
  description: 'Referral portal for GPs, physicians, diabetologists, paediatricians and optometrists. Refer cataract, diabetic retina, glaucoma, paediatric and emergency eye cases.',
  path: '/refer-a-patient',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="For healthcare professionals" title="Refer a patient to Drashya Eye Hospital" intro="A simple, secure way for doctors and optometrists to refer patients, share reports with consent, and track appointment status." crumbs={[{ name: 'Refer a Patient', path: '/refer-a-patient' }]}>
        <p className="mt-4 text-sm text-slate-600">Already referred? <Link href="/refer-a-patient/status" className="font-semibold text-teal-700 underline">Track a referral</Link> · Emergency referrals: call <a className="font-semibold" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a> (24×7)</p>
      </PageHero>
      <div className="container-x mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="card"><ReferralForm /></div>
        <aside className="space-y-4 text-sm text-slate-600">
          <div className="card"><p className="font-semibold text-navy-900">We accept referrals for</p><ul className="mt-2 list-disc space-y-1 pl-5"><li>Cataract evaluation</li><li>Diabetic retina screening</li><li>Glaucoma suspects</li><li>Retina conditions</li><li>Children’s eye problems</li><li>Refractive surgery work-up</li><li>Eye emergencies (24×7)</li></ul></div>
          <div className="card"><p className="font-semibold text-navy-900">Our commitment</p><p className="mt-2">Referrals are acknowledged and the patient is contacted to schedule. With patient authorisation, we send consultation feedback to the referring doctor.</p><p className="mt-2 text-xs text-slate-500">Drashya does not offer commissions, incentives or any financial benefit for referrals.</p></div>
        </aside>
      </div>
    </>
  );
}
