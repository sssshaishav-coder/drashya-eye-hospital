import { meta } from '@/lib/seo';
import { site, doctors } from '@/lib/site';
import { specialities } from '@/content/specialities';
import { PageHero } from '@/components/ui';
import { EnquiryForm } from '@/components/EnquiryForm';

export const metadata = meta({
  title: 'Book an Eye Appointment – Drashya Eye Hospital, Vadodara',
  description: 'Request an appointment at Drashya Eye Hospital, VIP Road, Karelibaug. Choose morning or evening OPD. We will call to confirm your time.',
  path: '/book-appointment',
});

export default async function Page({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const sp = await searchParams;
  const opts = specialities.filter((s) => s.availability === 'listed').map((s) => s.title);
  const pre = sp.for && opts.includes(sp.for) ? sp.for : undefined;
  return (
    <>
      <PageHero eyebrow="Appointments" title="Book an appointment" intro={`Request a slot and our reception will call to confirm. OPD: ${site.hours.opd}.`} crumbs={[{ name: 'Book Appointment', path: '/book-appointment' }]} />
      <div className="container-x mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="card"><EnquiryForm title="Request Appointment" speciality={pre} specialityOptions={[...opts, ...doctors.map((d) => `Consultation with ${d.name}`)]} /></div>
        <aside className="space-y-4 text-sm text-slate-600">
          <div className="card"><p className="font-semibold text-navy-900">What to bring</p><ul className="mt-2 list-disc space-y-1 pl-5"><li>Current glasses / contact lens details</li><li>Previous eye reports and prescriptions</li><li>List of current medicines</li><li>Insurance / VMC card if applicable</li></ul></div>
          <div className="card"><p className="font-semibold text-navy-900">If your pupils will be dilated</p><p className="mt-2">Near vision may stay blurred for 3–6 hours. Please avoid driving yourself home.</p></div>
          <div className="card border-red-100 bg-red-50/60"><p className="font-semibold text-red-900">Emergency?</p><p className="mt-2 text-red-900">Do not wait for a booking. Call {site.phone} — available 24×7.</p></div>
        </aside>
      </div>
    </>
  );
}
