import type { Metadata } from 'next';
import { site, doctors } from './site';

export function meta({ title, description, path, image, noindex }: { title: string; description: string; path: string; image?: string; noindex?: boolean }): Metadata {
  const url = `${site.url}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: { title, description, url, siteName: site.name, locale: 'en_IN', type: 'website', images: [{ url: image || '/images/building-front.webp' }] },
    twitter: { card: 'summary_large_image', title, description },
  };
}

const orgId = `${site.url}/#hospital`;

export function hospitalSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalClinic', 'LocalBusiness'],
    '@id': orgId,
    name: site.name,
    slogan: site.tagline,
    url: site.url,
    telephone: site.phone,
    image: `${site.url}/images/building-front.webp`,
    logo: `${site.url}/images/drashya-logo-signage.webp`,
    medicalSpecialty: 'Optometric',
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${site.address.line1}, ${site.address.line2}`,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.address.geo.lat, longitude: site.address.geo.lng },
    openingHoursSpecification: site.hours.opdSlots.map((s) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: site.hours.opdDays, opens: s.opens, closes: s.closes })),
    hasMap: site.address.mapsUrl,
    areaServed: { '@type': 'City', name: 'Vadodara' },
    employee: doctors.filter((d) => d.verified).map((d) => ({ '@id': `${site.url}/doctors/${d.slug}#physician` })),
    sameAs: [site.social.instagram, site.social.facebook].filter(Boolean),
  };
}

export function physicianSchema(slug: string) {
  const d = doctors.find((x) => x.slug === slug)!;
  return {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    '@id': `${site.url}/doctors/${d.slug}#physician`,
    name: d.name,
    medicalSpecialty: 'Ophthalmology',
    ...(d.verified ? { description: `${d.name}, ${d.qualifications} — ${d.role} at ${site.name}` } : {}),
    image: d.photo ? `${site.url}${d.photo}` : undefined,
    worksFor: { '@id': orgId },
    address: hospitalSchema().address,
    telephone: site.phone,
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function medicalPageSchema({ name, path, description, about }: { name: string; path: string; description: string; about?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name,
    url: `${site.url}${path}`,
    description,
    inLanguage: 'en-IN',
    publisher: { '@id': orgId },
    ...(about ? { about: { '@type': 'MedicalCondition', name: about } } : {}),
    lastReviewed: undefined,
  };
}

export function serviceSchema({ name, path, description }: { name: string; path: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalProcedure',
    name,
    url: `${site.url}${path}`,
    description,
    provider: { '@id': orgId },
  };
}
