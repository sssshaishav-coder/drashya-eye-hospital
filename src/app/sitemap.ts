import type { MetadataRoute } from 'next';
import { site, doctors } from '@/lib/site';
import { specialities } from '@/content/specialities';
import { symptoms } from '@/content/symptoms';
import { localities } from '@/content/localities';
import { publishedPosts } from '@/lib/posts';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string, priority = 0.6, changeFrequency: 'weekly' | 'monthly' = 'monthly') => ({ url: `${site.url}${p}`, lastModified: new Date(), priority, changeFrequency });
  const statics = ['/', '/about', '/doctors', '/facilities', '/technology', '/eye-treatments', '/eye-diseases', '/eye-surgery', '/symptoms', '/locations', '/patient-education', '/testimonials', '/insurance', '/blog', '/faq', '/contact', '/book-appointment', '/emergency-eye-care', '/refer-a-patient', '/privacy-policy', '/terms'];
  const posts = await publishedPosts(500);
  return [
    ...statics.map((p) => u(p, p === '/' ? 1 : 0.8, p === '/blog' ? 'weekly' : 'monthly')),
    ...doctors.map((d) => u(`/doctors/${d.slug}`, 0.8)),
    ...specialities.filter((s) => s.slug !== 'emergency-eye-care').map((s) => u(`/eye-treatments/${s.slug}`, s.availability === 'listed' ? 0.8 : 0.5)),
    ...symptoms.map((s) => u(`/symptoms/${s.slug}`, 0.7)),
    ...localities.map((l) => u(`/locations/${l.slug}`, 0.6)),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: new Date(p.published_at), priority: 0.6, changeFrequency: 'monthly' as const })),
  ];
}
