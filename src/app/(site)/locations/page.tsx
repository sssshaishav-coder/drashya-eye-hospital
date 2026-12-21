import { meta } from '@/lib/seo';
import { localities } from '@/content/localities';
import { PageHero, LinkCard, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Areas We Serve – Eye Hospital for Vadodara Neighbourhoods | Drashya',
  description: 'Drashya Eye Hospital on VIP Road, Karelibaug serves patients from Harni, New Sama, Fatehgunj, Alkapuri, Akota, Gotri, Manjalpur, Waghodia Road and more.',
  path: '/locations',
});

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Areas we serve" title="Eye care for patients across Vadodara" intro="Directions and practical tips for reaching Drashya Eye Hospital on VIP Road, Karelibaug, from your area." crumbs={[{ name: 'Locations', path: '/locations' }]} />
      <div className="container-x mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {localities.map((l) => <LinkCard key={l.slug} href={`/locations/${l.slug}`} title={l.name} text={`${l.distance}. ${l.notes}`} />)}
      </div>
      <CtaBand />
    </>
  );
}
