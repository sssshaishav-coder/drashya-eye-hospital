import { meta } from '@/lib/seo';
import { site, telLink, waLink } from '@/lib/site';
import { PageHero } from '@/components/ui';
import { EnquiryForm } from '@/components/EnquiryForm';
import { PhoneIcon, WhatsAppIcon, PinIcon, ClockIcon, AlertIcon } from '@/components/Icons';

export const metadata = meta({
  title: 'Contact Drashya Eye Hospital – VIP Road, Karelibaug, Vadodara',
  description: `Call ${site.phone} or WhatsApp Drashya Eye Hospital. 7-A Wagheshwari Society, beside SBI, VIP Road, Karelibaug. OPD Mon–Sat 10–2 and 5:30–8:30.`,
  path: '/contact',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Visit or reach us" crumbs={[{ name: 'Contact', path: '/contact' }]} />
      <div className="container-x mt-12 grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="card flex gap-4"><PinIcon className="h-6 w-6 shrink-0 text-teal-500" /><div><p className="font-semibold text-navy-900">Address</p><address className="mt-1 text-sm not-italic text-slate-600">{site.address.full}<br />(1st floor, beside SBI)</address><a href={site.address.mapsUrl} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold text-teal-600">Open in Google Maps →</a></div></div>
          <div className="card flex gap-4"><PhoneIcon className="h-6 w-6 shrink-0 text-teal-500" /><div><p className="font-semibold text-navy-900">Phone & WhatsApp</p><p className="mt-1 text-sm"><a className="font-semibold text-navy-900" href={telLink()}>{site.phone}</a> · <a className="font-semibold text-navy-900" href={telLink(site.phoneAlt)}>{site.phoneAlt}</a></p><a href={waLink(`Hello, I have a query for ${site.name}.`)} target="_blank" rel="noopener" className="btn mt-3 bg-[#25D366] text-white"><WhatsAppIcon /> Chat on WhatsApp</a></div></div>
          <div className="card flex gap-4"><ClockIcon className="h-6 w-6 shrink-0 text-teal-500" /><div><p className="font-semibold text-navy-900">OPD timings</p><p className="mt-1 text-sm text-slate-600">Monday – Saturday<br />Morning: 10:00 am – 2:00 pm<br />Evening: 5:30 pm – 8:30 pm</p></div></div>
          <div className="card flex gap-4 border-red-100 bg-red-50/50"><AlertIcon className="h-6 w-6 shrink-0 text-red-500" /><div><p className="font-semibold text-navy-900">24×7 Emergency eye care</p><p className="mt-1 text-sm text-slate-600">Call <a href={telLink()} className="font-semibold">{site.phone}</a> on your way.</p></div></div>
          <div className="overflow-hidden rounded-3xl ring-1 ring-navy-100">
            <iframe title="Map to Drashya Eye Hospital" loading="lazy" className="h-72 w-full" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent('Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara')}&output=embed`} />
          </div>
        </div>
        <div className="card self-start"><EnquiryForm title="Send an Enquiry" /></div>
      </div>
    </>
  );
}
