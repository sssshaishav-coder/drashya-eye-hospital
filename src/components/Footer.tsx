import Link from 'next/link';
import { site, telLink, waLink } from '@/lib/site';
import { specialities } from '@/content/specialities';
import { localities } from '@/content/localities';

export function Footer() {
  const top = ['cataract-surgery', 'lasik', 'glaucoma', 'diabetic-retinopathy', 'paediatric-ophthalmology', 'dry-eye-syndrome', 'emergency-eye-care', 'routine-eye-examination']
    .map((s) => specialities.find((x) => x.slug === s)!);
  return (
    <footer className="mt-24 bg-navy-900 pb-28 text-navy-100 lg:pb-10">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-display text-xl text-white">{site.name}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-teal-300">{site.tagline}</p>
          <address className="mt-4 text-sm not-italic leading-relaxed">{site.address.full}</address>
          <p className="mt-3 text-sm">
            <a className="font-semibold text-white" href={telLink()}>{site.phone}</a><br />
            <a className="font-semibold text-white" href={telLink(site.phoneAlt)}>{site.phoneAlt}</a>
          </p>
          <p className="mt-3 text-sm">OPD: {site.hours.opd}<br /><span className="text-teal-300">{site.hours.emergency}</span></p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Treatments</p>
          <ul className="space-y-2 text-sm">{top.map((s) => <li key={s.slug}><Link className="hover:text-white" href={`/eye-treatments/${s.slug}`}>{s.title}</Link></li>)}</ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Patients</p>
          <ul className="space-y-2 text-sm">
            {[['/book-appointment', 'Book Appointment'], ['/insurance', 'Insurance & Cashless'], ['/symptoms', 'Symptom Guide'], ['/patient-education', 'Patient Education'], ['/testimonials', 'Patient Stories'], ['/faq', 'FAQs'], ['/blog', 'Eye Health Blog'], ['/refer-a-patient', 'For Doctors: Refer a Patient']].map(([h, l]) => (
              <li key={h}><Link className="hover:text-white" href={h}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">Areas we serve</p>
          <ul className="grid grid-cols-2 gap-2 text-sm">{localities.map((l) => <li key={l.slug}><Link className="hover:text-white" href={`/locations/${l.slug}`}>{l.name}</Link></li>)}</ul>
          <div className="mt-5 flex gap-3 text-sm">
            <a className="hover:text-white" href={waLink('Hello, I have a query for Drashya Eye Hospital.')} target="_blank" rel="noopener">WhatsApp</a>
            {site.social.instagram && <a className="hover:text-white" href={site.social.instagram} target="_blank" rel="noopener">Instagram</a>}
            {site.social.facebook && <a className="hover:text-white" href={site.social.facebook} target="_blank" rel="noopener">Facebook</a>}
          </div>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-navy-200 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} {site.name}, Vadodara. Information on this website is for patient education and is not a substitute for a medical consultation.</p>
        <p className="flex gap-4"><Link href="/privacy-policy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/admin" className="hover:text-white">Staff login</Link></p>
      </div>
    </footer>
  );
}
