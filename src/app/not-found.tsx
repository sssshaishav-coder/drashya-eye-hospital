import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-2 text-4xl">We couldn’t find that page</h1>
      <p className="mt-3 text-slate-600">Try our treatments or symptom guides, or contact the hospital.</p>
      <div className="mt-6 flex justify-center gap-3"><Link href="/eye-treatments" className="btn-primary">Treatments</Link><Link href="/contact" className="btn-ghost">Contact</Link></div>
    </div>
  );
}
