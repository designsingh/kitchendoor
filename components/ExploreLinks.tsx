import Link from 'next/link';
import { landings, payPageFor, payRoles, roleTitle } from '@/lib/seo';
import { directoryMeta } from '@/lib/directory';

/**
 * Crawlable "Explore" block rendered on every page (via SiteShell), so the home page, /jobs/, /pay/ and every other page
 * link straight to the guides, the pay-by-role pages, the job landing pages (role, city, role-in-city), the venue hub and the
 * postal-area hubs. Built from the same real data and the same indexable rules as the sitemap: it never links to a page that
 * is noindex or does not exist. Plain server HTML, no JS needed to see the links.
 */
export function ExploreLinks() {
  const live = landings.filter((l) => l.indexable);
  const roles = live.filter((l) => l.kind === 'role');
  const cities = live.filter((l) => l.kind === 'city');
  const roleCities = live.filter((l) => l.kind === 'role-city');
  const pay = payRoles.filter((r) => payPageFor(r).indexable);
  const areas = directoryMeta.total > 0 ? directoryMeta.indexableFsas : [];
  return (
    <nav aria-label="Explore 86list" className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl"><Link href="/guides/">Guides</Link></h2>
          <ul className="mt-2 space-y-1">
            <li><Link href="/guides/tip-out-ontario/" className="tap inline-flex items-center">Tip-out in Ontario: how it works and what the law says</Link></li>
            <li><Link href="/guides/restaurant-jobs-toronto/" className="tap inline-flex items-center">How to get a restaurant job in Toronto</Link></li>
            <li><Link href="/guides/unpaid-trial-shifts-late-pay-ontario/" className="tap inline-flex items-center">Unpaid trial shifts and late pay in Ontario</Link></li>
            <li><Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/" className="tap inline-flex items-center">Breaks, cut shifts and overtime in Ontario</Link></li>
            <li><Link href="/guides/server-bartender-minimum-wage-ontario/" className="tap inline-flex items-center">Do servers, waitresses and bartenders get minimum wage in Ontario?</Link></li>
            <li><Link href="/guides/public-holiday-pay-ontario/" className="tap inline-flex items-center">Public holiday pay in Ontario for restaurant workers</Link></li>
            <li><Link href="/guides/vacation-pay-ontario/" className="tap inline-flex items-center">Vacation pay in Ontario: 4%, 6% and when you get it</Link></li>
          </ul>
          <h2 className="mt-5 font-display text-xl">Pay by role</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <li><Link href="/pay/" className="tap inline-flex items-center font-bold">All roles</Link></li>
            <li><Link href="/pay/minimum-wage-ontario/" className="tap inline-flex items-center">Ontario minimum wage</Link></li>
            {pay.map((r) => (
              <li key={r}><Link href={`/pay/${r}/`} className="tap inline-flex items-center">{roleTitle(r)} pay</Link></li>
            ))}
          </ul>
          <h2 className="mt-5 font-display text-xl">Places and venues</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <li><Link href="/venues/" className="tap inline-flex items-center font-bold">Venues with jobs or reviews</Link></li>
            {areas.length > 0 && <li><Link href="/places/" className="tap inline-flex items-center font-bold">Every place, by postal area</Link></li>}
            {areas.map((f) => (
              <li key={f}><Link href={`/places/${f}/`} className="tap inline-flex items-center">{f}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-xl">Jobs by role</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <li><Link href="/jobs/" className="tap inline-flex items-center font-bold">All jobs</Link></li>
            {roles.map((l) => (
              <li key={l.slug}><Link href={`/jobs/${l.slug}/`} className="tap inline-flex items-center">{l.h1.replace(' in Toronto & the GTA', '')}</Link></li>
            ))}
          </ul>
          <h2 className="mt-5 font-display text-xl">Jobs by city</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {cities.map((l) => (
              <li key={l.slug}><Link href={`/jobs/${l.slug}/`} className="tap inline-flex items-center">{l.city}</Link></li>
            ))}
          </ul>
          {roleCities.length > 0 && (
            <>
              <h2 className="mt-5 font-display text-xl">Role in city</h2>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {roleCities.map((l) => (
                  <li key={l.slug}><Link href={`/jobs/${l.slug}/`} className="tap inline-flex items-center">{l.h1}</Link></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
