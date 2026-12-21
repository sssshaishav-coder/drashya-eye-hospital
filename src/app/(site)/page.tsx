import Image from 'next/image';
import Link from 'next/link';
import { site, doctors, waLink, telLink } from '@/lib/site';
import { meta, faqSchema } from '@/lib/seo';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { localities } from '@/content/localities';
import { OpenAssistant } from '@/components/OpenAssistant';
import { CtaBand, Faq, JsonLd, LinkCard } from '@/components/ui';
import { CalendarIcon, WhatsAppIcon, PhoneIcon, ShieldIcon, ClockIcon, PinIcon, AlertIcon, ArrowIcon, EyeIcon } from '@/components/Icons';

export const metadata = meta({
  title: 'Drashya Eye Hospital – Best Eye Care in Vadodara | VIP Road, Karelibaug',
  description: 'Eye hospital on VIP Road, Karelibaug, Vadodara. Cataract surgery, LASIK, glaucoma, diabetic retina and children’s eye care with 24×7 emergency eye services and VMC cashless facility.',
  path: '/',
});

const featured = [
  { slug: 'cataract-surgery', blurb: 'Small-incision phaco surgery with a choice of intraocular lenses.' },
  { slug: 'lasik', blurb: 'Freedom from glasses for suitable eyes, after a detailed eligibility work-up.' },
  { slug: 'diabetic-retinopathy', blurb: 'Yearly dilated retina checks protect vision in diabetes.' },
  { slug: 'glaucoma', blurb: 'Early detection of the “silent thief of sight” with pressure and nerve checks.' },
  { slug: 'paediatric-ophthalmology', blurb: 'Child-friendly eye checks for myopia, squint and lazy eye.' },
  { slug: 'emergency-eye-care', blurb: 'Injury, chemical splash or sudden vision loss — 24×7.' },
];

const homeFaqs = [
  { q: 'What are the OPD timings at Drashya Eye Hospital?', a: `OPD runs ${site.hours.opd}. Emergency eye care is available 24×7.` },
  { q: 'Where is Drashya Eye Hospital located?', a: `${site.address.full}. The hospital is on the 1st floor.` },
  { q: 'Is cashless treatment available?', a: 'Drashya is a V.M.C.-approved hospital offering cashless facility for eligible Vadodara Municipal Corporation employees. For private insurance and TPAs, cashless approval depends on your insurer, policy and pre-authorisation — use our eligibility enquiry to check.' },
  { q: 'Do I need an appointment?', a: 'Booking ahead reduces waiting time. You can book online, on WhatsApp, or by calling the hospital. Emergencies are seen without an appointment.' },
];

export default function Home() {
  const k = doctors[0];
  return (
    <>
      <JsonLd data={faqSchema(homeFaqs)} />
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-50 via-white to-teal-50/60">
        <div aria-hidden className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-teal-100/50 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 py-12 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div className="fade-up">
            <p className="eyebrow">Eye Hospital · VIP Road, Karelibaug, Vadodara</p>
            <h1 className="h-display mt-3 text-[2.6rem] leading-[1.05] sm:text-6xl">Clear vision,<br /><span className="text-teal-600">expert care</span>, close to home.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              {site.name} offers comprehensive eye care — from routine check-ups and spectacle power to cataract surgery, retina and glaucoma care — with <strong className="text-navy-900">24×7 emergency eye services</strong>.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/book-appointment" className="btn-primary"><CalendarIcon /> Book Appointment</Link>
              <a href={waLink(`Hello, I would like to book an eye check-up at ${site.name}.`)} target="_blank" rel="noopener" className="btn bg-[#25D366] text-white hover:bg-[#1fb757]"><WhatsAppIcon /> WhatsApp Us</a>
              <a href={telLink()} className="btn-ghost"><PhoneIcon /> {site.phone}</a>
            </div>
            <dl className="mt-9 grid max-w-xl grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div className="flex gap-2"><ClockIcon className="h-5 w-5 shrink-0 text-teal-500" /><div><dt className="font-semibold text-navy-900">Mon – Sat</dt><dd className="text-slate-600">10–2 · 5:30–8:30</dd></div></div>
              <div className="flex gap-2"><AlertIcon className="h-5 w-5 shrink-0 text-teal-500" /><div><dt className="font-semibold text-navy-900">Emergency</dt><dd className="text-slate-600">Available 24×7</dd></div></div>
              <div className="flex gap-2"><ShieldIcon className="h-5 w-5 shrink-0 text-teal-500" /><div><dt className="font-semibold text-navy-900">VMC cashless</dt><dd className="text-slate-600">Approved hospital</dd></div></div>
            </dl>
          </div>
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy-100 shadow-2xl ring-1 ring-navy-100">
              <Image src={k.photo!} alt={`${k.name}, ophthalmologist at ${site.name}`} fill priority sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-navy-100 sm:-left-8">
              <p className="font-display text-lg text-navy-900">{k.name}</p>
              <p className="text-xs font-medium text-teal-600">{k.qualifications} · {k.role}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIALITIES */}
      <section className="container-x mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">How we can help</p><h2 className="h-display mt-2 text-3xl sm:text-4xl">Eye care for every stage of life</h2></div>
          <Link href="/eye-treatments" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-600">All treatments <ArrowIcon className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((f) => { const s = specialities.find((x) => x.slug === f.slug)!; return <LinkCard key={f.slug} href={`/eye-treatments/${s.slug}`} title={s.title} text={f.blurb} tag={s.group} />; })}
        </div>
      </section>

      {/* SYMPTOMS */}
      <section className="mt-20 bg-navy-50/60 py-16">
        <div className="container-x grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Not sure what you need?</p>
            <h2 className="h-display mt-2 text-3xl sm:text-4xl">Start with what you’re noticing</h2>
            <p className="mt-4 leading-relaxed text-slate-600">Patient-friendly guides explain what a symptom may mean, the warning signs that need urgent care, and which tests help. They are for understanding — not a diagnosis.</p>
            <OpenAssistant />
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {symptoms.slice(0, 12).map((s) => (
              <li key={s.slug}><Link href={`/symptoms/${s.slug}`} className="flex h-full items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-medium text-navy-900 shadow-sm ring-1 ring-navy-100 hover:ring-teal-300"><EyeIcon className="h-4 w-4 shrink-0 text-teal-500" />{s.title}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      {/* ABOUT + PHOTOS */}
      <section className="container-x mt-20 grid items-center gap-10 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-3xl"><Image src="/images/building-front.webp" alt="Drashya Eye Hospital building on VIP Road, Karelibaug" fill sizes="(min-width:768px) 45vw, 90vw" className="object-cover" /></div>
          <div className="relative aspect-square overflow-hidden rounded-3xl"><Image src="/images/facilities-collage.webp" alt="Examination rooms and equipment at Drashya Eye Hospital" fill sizes="22vw" className="object-cover" /></div>
          <div className="relative aspect-square overflow-hidden rounded-3xl"><Image src="/images/waiting-reception.webp" alt="Reception and waiting area" fill sizes="22vw" className="object-cover" /></div>
        </div>
        <div>
          <p className="eyebrow">About Drashya</p>
          <h2 className="h-display mt-2 text-3xl sm:text-4xl">Comprehensive eye care on VIP Road</h2>
          <p className="mt-4 leading-relaxed text-slate-600">Drashya Eye Hospital is located on the 1st floor at Wagheshwari Society, beside SBI, VIP Road, Karelibaug. The hospital provides eye examinations, diagnostics, cataract and refractive surgery, retina and glaucoma services, children’s eye care and emergency eye services.</p>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="flex gap-3"><ShieldIcon className="h-5 w-5 shrink-0 text-teal-500" /> V.M.C.-approved hospital with cashless facility for eligible VMC employees</li>
            <li className="flex gap-3"><ShieldIcon className="h-5 w-5 shrink-0 text-teal-500" /> Mediclaim and TPA assistance, subject to insurer approval</li>
            <li className="flex gap-3"><PinIcon className="h-5 w-5 shrink-0 text-teal-500" /> Two OPD sessions daily, Monday to Saturday</li>
          </ul>
          <div className="mt-7 flex gap-3"><Link href="/about" className="btn-primary">About the hospital</Link><Link href="/facilities" className="btn-ghost">Our facilities</Link></div>
        </div>
      </section>

      {/* DOCTORS */}
      <section className="container-x mt-20">
        <p className="eyebrow">Our doctors</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">Meet your ophthalmologist</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {doctors.map((d) => (
            <Link key={d.slug} href={`/doctors/${d.slug}`} className="card flex items-center gap-5 hover:border-teal-200">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-navy-50">
                {d.photo ? <Image src={d.photo} alt={d.name} fill sizes="96px" className="object-cover object-[50%_40%]" /> : <span className="iris absolute inset-4 rounded-full opacity-60" />}
              </div>
              <div><p className="font-display text-xl text-navy-900">{d.name}</p><p className="text-sm text-teal-600">{d.qualifications}</p><p className="mt-1 text-sm text-slate-500">{d.role}</p></div>
            </Link>
          ))}
        </div>
      </section>

      {/* INSURANCE + REFERRAL */}
      <section className="container-x mt-20 grid gap-5 md:grid-cols-2">
        <div className="card bg-gradient-to-br from-teal-50 to-white">
          <p className="eyebrow">Insurance & cashless</p>
          <h3 className="h-display mt-2 text-2xl">Check your insurance eligibility</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Share your insurer or TPA and proposed treatment, and our desk will tell you what’s needed for cashless or reimbursement. Approval always depends on your insurer and policy.</p>
          <Link href="/insurance" className="btn-teal mt-5">Check eligibility</Link>
        </div>
        <div className="card bg-gradient-to-br from-navy-50 to-white">
          <p className="eyebrow">For doctors</p>
          <h3 className="h-display mt-2 text-2xl">Refer a patient to Drashya</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">GPs, physicians, diabetologists, paediatricians and optometrists can refer patients securely and track appointment status.</p>
          <Link href="/refer-a-patient" className="btn-primary mt-5">Referral portal</Link>
        </div>
      </section>

      {/* AREAS */}
      <section className="container-x mt-20">
        <p className="eyebrow">Areas we serve</p>
        <h2 className="h-display mt-2 text-3xl">Patients from across Vadodara</h2>
        <div className="mt-6 flex flex-wrap gap-2">
          {localities.map((l) => <Link key={l.slug} href={`/locations/${l.slug}`} className="rounded-full border border-navy-100 px-4 py-2 text-sm text-navy-800 hover:border-teal-300 hover:bg-teal-50">{l.name}</Link>)}
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x mt-20 max-w-3xl">
        <h2 className="h-display text-3xl">Frequently asked questions</h2>
        <div className="mt-6"><Faq faqs={homeFaqs} /></div>
        <Link href="/faq" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-600">More FAQs <ArrowIcon className="h-4 w-4" /></Link>
      </section>

      <CtaBand />
    </>
  );
}
