import Image from 'next/image';
import Link from 'next/link';
import { meta } from '@/lib/seo';
import { site, doctors } from '@/lib/site';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'About Drashya Eye Hospital – Comprehensive Eye Care, Karelibaug Vadodara',
  description: 'Drashya Eye Hospital on VIP Road, Karelibaug provides comprehensive eye care, surgery and 24×7 emergency eye services. Learn about our hospital and team.',
  path: '/about',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="About us" title="Comprehensive eye care in Karelibaug" intro={`${site.name} is an eye hospital on VIP Road, Karelibaug, Vadodara, providing examination, diagnostics, surgery and 24×7 emergency eye care.`} crumbs={[{ name: 'About', path: '/about' }]} />
      <div className="container-x mt-12 grid gap-12 md:grid-cols-2">
        <div className="prose-x">
          <h2>Our approach</h2>
          <p>Every patient deserves a clear explanation of their eye condition, the options available, and what to expect. Our team focuses on thorough examination, honest advice and careful follow-up.</p>
          <h2>Services</h2>
          <ul>
            <li>Comprehensive eye examination and diagnostics</li>
            <li>Cataract and refractive surgery</li>
            <li>Retina and glaucoma services</li>
            <li>Paediatric eye care</li>
            <li>24×7 emergency eye services</li>
            <li>Cashless and mediclaim assistance; V.M.C.-approved hospital for eligible VMC employees</li>
          </ul>
          <h2>Our doctors</h2>
          <ul>{doctors.map((d) => <li key={d.slug}><Link className="font-semibold text-navy-900 underline" href={`/doctors/${d.slug}`}>{d.name}</Link> — {d.qualifications}</li>)}</ul>
          <h2>Visit us</h2>
          <p>{site.address.full} (1st floor).<br />OPD: {site.hours.opd}.<br />{site.hours.emergency}.</p>
        </div>
        <div className="grid gap-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Image src="/images/building-front.webp" alt="Drashya Eye Hospital building, VIP Road" fill sizes="(min-width:768px) 45vw, 90vw" className="object-cover" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-square overflow-hidden rounded-3xl"><Image src="/images/drashya-logo-signage.webp" alt="Drashya Eye Hospital logo signage — Comprehensive Eye Care" fill sizes="22vw" className="object-cover" /></div>
            <div className="relative aspect-square overflow-hidden rounded-3xl"><Image src="/images/waiting-reception.webp" alt="Reception and waiting area" fill sizes="22vw" className="object-cover" /></div>
          </div>
        </div>
      </div>
      <CtaBand />
    </>
  );
}
