import { meta } from '@/lib/seo';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { PageHero, CtaBand } from '@/components/ui';
import { EducationSearch, type EduItem } from '@/components/EducationSearch';

export const metadata = meta({
  title: 'Patient Education Centre – Eye Health Guides | Drashya Eye Hospital',
  description: 'Searchable eye health library: cataract, glaucoma, diabetic eye disease, LASIK, children’s eyes, dry eye, screen strain and after-surgery care.',
  path: '/patient-education',
});

const map: Record<string, string> = {
  Cataract: 'Understanding Cataracts', Glaucoma: 'Understanding Glaucoma', Retina: 'Retina Health',
  Refractive: 'LASIK & Vision Correction', 'Paediatric & Squint': "Children's Eye Health", 'Cornea & Surface': 'Dry Eye & Screen Strain',
  'Other Specialities': 'Other Conditions', 'General & Emergency': 'Everyday Eye Care',
};

export default function Page() {
  const items: EduItem[] = [
    ...specialities.map((s) => ({ title: s.title, href: s.slug === 'emergency-eye-care' ? '/emergency-eye-care' : `/eye-treatments/${s.slug}`, text: s.summary, section: s.slug === 'diabetic-retinopathy' ? 'Diabetic Eye Disease' : map[s.group] })),
    ...symptoms.map((s) => ({ title: s.title, href: `/symptoms/${s.slug}`, text: s.intro, section: 'Symptom Guides' })),
  ];
  const sections = [...new Set(items.map((i) => i.section))];
  return (
    <>
      <PageHero eyebrow="Patient education centre" title="Learn about your eyes" intro="Reliable, plain-language guides. Gujarati and Hindi versions, videos and downloadable patient leaflets are added from the admin dashboard as they are clinically reviewed." crumbs={[{ name: 'Patient Education', path: '/patient-education' }]} />
      <div className="container-x mt-10"><EducationSearch items={items} sections={sections} /></div>
      <CtaBand />
    </>
  );
}
