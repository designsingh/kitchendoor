import { PreviewNote } from './PreviewNote';
import { Nav } from './Nav';
import { Footer } from './Footer';

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PreviewNote />
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
