import { PreviewNote } from './PreviewNote';
import { Nav } from './Nav';
import { Footer } from './Footer';
import { ExploreLinks } from './ExploreLinks';
import { JsonLd } from './JsonLd';
import { siteLd } from '@/lib/site-ld';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteLd()} />
      <PreviewNote />
      <Nav />
      <main className="flex-1">{children}</main>
      <ExploreLinks />
      <Footer />
    </>
  );
}
