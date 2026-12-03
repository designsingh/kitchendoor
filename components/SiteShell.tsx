import { SampleBanner } from './SampleBanner';
import { Nav } from './Nav';
import { Footer } from './Footer';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SampleBanner />
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
