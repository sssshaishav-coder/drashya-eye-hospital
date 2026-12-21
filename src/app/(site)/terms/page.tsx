import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero } from '@/components/ui';

export const metadata = meta({ title: 'Terms of Use | Drashya Eye Hospital', description: 'Terms of use for the Drashya Eye Hospital website, including the medical information disclaimer.', path: '/terms' });

export default function Page() {
  return (
    <>
      <PageHero title="Terms of use" crumbs={[{ name: 'Terms', path: '/terms' }]} />
      <article className="container-x prose-x mt-10 max-w-3xl">
        <h2>Medical information disclaimer</h2><p>Content on this website, including the AI assistant, is general patient education. It is not a diagnosis, prescription or substitute for consultation with a qualified ophthalmologist. Do not start, stop or change any medicine based on this website.</p>
        <h2>Emergencies</h2><p>For an eye emergency call {site.phone} (24×7) or go to the nearest emergency department. Do not rely on website forms or chat in an emergency.</p>
        <h2>Appointments</h2><p>An online request is not a confirmed appointment until our team confirms it with you.</p>
        <h2>Insurance</h2><p>Information about insurance or cashless facilities is indicative. Coverage and approval are decided by your insurer or TPA.</p>
        <h2>Reviews and testimonials</h2><p>We publish only genuine testimonials with written patient consent and do not offer incentives for reviews.</p>
      </article>
    </>
  );
}
