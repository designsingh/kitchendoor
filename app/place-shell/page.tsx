import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { pageMeta } from '@/lib/site';

// Template for server-rendered directory pages. functions/_place.ts fetches this page's HTML, strips the scripts and swaps
// the @@ tokens. Nobody should land here directly: noindex, not in the sitemap.
export const metadata = pageMeta({ title: '@@T@@', description: '@@D@@', path: '/place-shell/', indexable: false });

export default function PlaceShell() {
  return (
    <>
      <div role="status" className="bg-ink px-4 py-2 text-center text-[13px] leading-snug text-cream">
        <span className="font-bold text-[#FFE45C]">Early days:</span> every review is read by a person before it goes up.
        Places and jobs are real; nothing here is made up.
      </div>
      <Nav />
      <main className="flex-1" dangerouslySetInnerHTML={{ __html: '@@BODY@@' }} />
      <Footer />
    </>
  );
}
