import { meta } from '@/lib/seo';
import { db } from '@/lib/supabase';
import { PageHero } from '@/components/ui';

export const metadata = meta({ title: 'Track a Referral | Drashya Eye Hospital', description: 'Check the status of a patient referral to Drashya Eye Hospital.', path: '/refer-a-patient/status', noindex: true });
export const dynamic = 'force-dynamic';

const LABEL: Record<string, string> = { received: 'Received', acknowledged: 'Acknowledged', scheduled: 'Appointment scheduled', seen: 'Patient seen', feedback_sent: 'Feedback sent', closed: 'Closed', could_not_contact: 'Unable to contact patient' };

export default async function Page({ searchParams }: { searchParams: Promise<{ code?: string; mobile?: string }> }) {
  const { code, mobile } = await searchParams;
  type R = { status: string; category: string; appointment_at: string | null; updated_at: string };
  let result = null as R | null;
  let checked = false;
  const c = db();
  if (code && mobile && c) {
    checked = true;
    const digits = mobile.replace(/\D/g, '').slice(-10);
    const { data } = await c.from('referrals').select('status,category,appointment_at,updated_at,referrers!inner(mobile)').eq('code', code.toUpperCase()).like('referrers.mobile', `%${digits}`).maybeSingle();
    result = data as unknown as R | null;
  }
  return (
    <>
      <PageHero eyebrow="Referral portal" title="Track a referral" intro="Enter the referral code and your (referring doctor’s) mobile number. Patient details are not displayed here." crumbs={[{ name: 'Refer a Patient', path: '/refer-a-patient' }, { name: 'Track', path: '/refer-a-patient/status' }]} />
      <div className="container-x mt-10 max-w-xl">
        <form className="card grid gap-4" method="get">
          <div><label className="label" htmlFor="code">Referral code</label><input id="code" name="code" defaultValue={code} required className="field uppercase" /></div>
          <div><label className="label" htmlFor="mobile">Referring doctor’s mobile</label><input id="mobile" name="mobile" defaultValue={mobile} required inputMode="tel" className="field" /></div>
          <button className="btn-primary">Check status</button>
        </form>
        {checked && (result ? (
          <div className="card mt-6"><p className="eyebrow">{result.category}</p><p className="mt-1 font-display text-2xl text-navy-900">{LABEL[result.status] || result.status}</p>
            {result.appointment_at && <p className="mt-2 text-sm text-slate-600">Appointment: {new Date(result.appointment_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p>}
            <p className="mt-2 text-xs text-slate-400">Last updated {new Date(result.updated_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p></div>
        ) : <p className="mt-6 text-sm text-red-600">No referral found for that code and mobile number.</p>)}
        {!c && <p className="mt-6 text-sm text-amber-700">Referral tracking becomes available once the database is connected.</p>}
      </div>
    </>
  );
}
