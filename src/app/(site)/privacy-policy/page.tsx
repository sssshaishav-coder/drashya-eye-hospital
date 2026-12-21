import { meta } from '@/lib/seo';
import { site } from '@/lib/site';
import { PageHero } from '@/components/ui';

export const metadata = meta({ title: 'Privacy Policy | Drashya Eye Hospital', description: 'How Drashya Eye Hospital collects, uses and protects personal data submitted through this website, under India’s DPDP Act, 2023.', path: '/privacy-policy' });

export default function Page() {
  return (
    <>
      <PageHero title="Privacy policy" crumbs={[{ name: 'Privacy Policy', path: '/privacy-policy' }]} intro="Draft for review by the hospital’s legal adviser before launch." />
      <article className="container-x prose-x mt-10 max-w-3xl">
        <h2>Who we are</h2><p>{site.name}, {site.address.full} (“we”), is the Data Fiduciary for personal data submitted through this website, under the Digital Personal Data Protection Act, 2023.</p>
        <h2>What we collect</h2><ul><li>Enquiry and appointment details: name, mobile, optional email, age, preferred date, reason for visit.</li><li>Insurance enquiries: insurer/TPA name, policy type, proposed treatment.</li><li>Doctor referrals: referring doctor details, minimum necessary patient details, and reports only with patient consent.</li><li>Chat assistant messages, to answer your question and, if you ask, to request an appointment.</li><li>Technical data: pages visited and how you arrived (e.g. Google search), to improve the website.</li></ul>
        <h2>Why we use it</h2><p>To respond to your enquiry, schedule and remind you about appointments, process insurance queries, coordinate referrals, and improve our services. We collect only the minimum needed. Website enquiries are kept separate from clinical medical records.</p>
        <h2>Consent and your choices</h2><p>We contact you about your enquiry only with your consent. Eye-health tips and check-up reminders are sent only if you opt in, and you can opt out at any time by replying STOP on WhatsApp or contacting us. You may withdraw consent, request access, correction or erasure of your data, or nominate another person, by writing to us.</p>
        <h2>AI assistant</h2><p>The website assistant provides general information only and is not a doctor. Please do not share detailed medical records in chat. Messages may be processed by our AI service provider under contractual safeguards; identifiable health information is not used to train AI models.</p>
        <h2>Sharing</h2><p>We do not sell personal data. We share it only with service providers who help us operate (hosting, database, messaging, email) under confidentiality obligations, with your insurer/TPA when you ask us to, or where required by law.</p>
        <h2>Security and retention</h2><p>Data is encrypted in transit, access is role-based and logged, and enquiry data is retained only as long as needed for the purposes above or as required by law.</p>
        <h2>Contact / grievances</h2><p>Write to the hospital at the address above or call {site.phone}. If unresolved, you may approach the Data Protection Board of India.</p>
      </article>
    </>
  );
}
