import { site, doctors } from '@/lib/site';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';

/** /llms.txt — concise, factual summary for AI search engines. */
export const dynamic = 'force-static';
export function GET() {
  const body = `# ${site.name}

> ${site.tagline}. Eye hospital at ${site.address.full}. OPD ${site.hours.opd}. ${site.hours.emergency}. Phone/WhatsApp ${site.phone} (alt. ${site.phoneAlt}). V.M.C.-approved hospital with cashless facility for eligible Vadodara Municipal Corporation employees.

## Doctors
${doctors.map((d) => `- [${d.name}](${site.url}/doctors/${d.slug}): ${d.verified ? d.qualifications : 'profile being verified'} — ${d.role}`).join('\n')}

## Services
${specialities.filter((s) => s.availability === 'listed').map((s) => `- [${s.title}](${site.url}${s.slug === 'emergency-eye-care' ? '/emergency-eye-care' : `/eye-treatments/${s.slug}`}): ${s.summary}`).join('\n')}

## Symptom guides
${symptoms.map((s) => `- [${s.title}](${site.url}/symptoms/${s.slug})`).join('\n')}

## Key pages
- [Book appointment](${site.url}/book-appointment)
- [Insurance & cashless](${site.url}/insurance)
- [Emergency eye care](${site.url}/emergency-eye-care)
- [Refer a patient (doctors)](${site.url}/refer-a-patient)
- [Contact & directions](${site.url}/contact)
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
