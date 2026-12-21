import Link from 'next/link';
import { meta } from '@/lib/seo';
import { publishedPosts } from '@/lib/posts';
import { PageHero, CtaBand } from '@/components/ui';

export const metadata = meta({
  title: 'Eye Health Blog – Tips & Guides from Drashya Eye Hospital, Vadodara',
  description: 'Clinically reviewed articles on cataract, diabetic eye care, glaucoma, LASIK, children’s eyes, screen time and seasonal eye care.',
  path: '/blog',
});
export const revalidate = 300;

const CATS = ['Cataract Awareness', 'Retina Awareness', 'Diabetic Eye Care', 'Glaucoma Awareness', 'LASIK and Vision Correction', "Children's Eye Health", 'Eye Health for Senior Citizens', 'Computer and Mobile Screen Eye Care', 'Common Eye Symptoms', 'Eye Surgery Education', 'Seasonal Eye Care', 'Frequently Asked Eye Questions'];

export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const all = await publishedPosts();
  const posts = c ? all.filter((p) => p.category === c) : all;
  return (
    <>
      <PageHero eyebrow="Eye health blog" title="Eye health, explained" intro="Every article is reviewed by an ophthalmologist before it is published." crumbs={[{ name: 'Blog', path: '/blog' }]} />
      <div className="container-x mt-10">
        <div className="flex flex-wrap gap-2">
          <Link href="/blog" className={`rounded-full px-3.5 py-1.5 text-sm ${!c ? 'bg-navy-800 text-white' : 'bg-navy-50 text-navy-800'}`}>All</Link>
          {CATS.map((x) => <Link key={x} href={`/blog?c=${encodeURIComponent(x)}`} className={`rounded-full px-3.5 py-1.5 text-sm ${c === x ? 'bg-navy-800 text-white' : 'bg-navy-50 text-navy-800'}`}>{x}</Link>)}
        </div>
        {posts.length === 0 ? (
          <div className="card mx-auto mt-10 max-w-xl text-center"><p className="font-display text-xl text-navy-900">New articles are being reviewed</p><p className="mt-2 text-sm text-slate-600">Meanwhile, explore our <Link href="/patient-education" className="font-semibold underline">patient education centre</Link>.</p></div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="card hover:border-teal-200">
                <span className="eyebrow">{p.category}</span>
                <span className="mt-1 block font-display text-xl text-navy-900">{p.title}</span>
                <span className="mt-2 line-clamp-3 block text-sm text-slate-600">{p.excerpt}</span>
                <span className="mt-4 block text-xs text-slate-400">{new Date(p.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <CtaBand />
    </>
  );
}
