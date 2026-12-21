import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ActionBar } from '@/components/ActionBar';
import { Assistant } from '@/components/Assistant';
import { JsonLd } from '@/components/ui';
import { hospitalSchema } from '@/lib/seo';
import { buildWaMap } from '@/lib/links';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <JsonLd data={hospitalSchema()} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <ActionBar waMap={buildWaMap()} />
      <Assistant />
    </>
  );
}
