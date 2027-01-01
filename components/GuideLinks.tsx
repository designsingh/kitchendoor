import Link from 'next/link';

/** Crawlable "know your rights" links to the guides and pay pages, placed in the main content of the homepage, /jobs/,
 *  job landing pages and individual job postings, so those pages pass visitors and crawlers on to the guides with
 *  descriptive anchor text. Server-rendered plain links. */
export function GuideLinks({ heading = 'Know your rights at work', className = 'mt-8' }: { heading?: string; className?: string }) {
  const items = [
    { href: '/guides/unpaid-trial-shifts-late-pay-ontario/', label: 'Are unpaid trial shifts legal in Ontario?' },
    { href: '/guides/tip-out-ontario/', label: 'Tip-out laws in Ontario: pools and who can share' },
    { href: '/guides/restaurant-breaks-cut-shifts-overtime-ontario/', label: 'Breaks, cut shifts and overtime in Ontario' },
    { href: '/guides/restaurant-jobs-toronto/', label: 'How to get a restaurant job in Toronto' },
    { href: '/pay/', label: 'Restaurant pay by role in the GTA' },
    { href: '/pay/minimum-wage-ontario/', label: 'Ontario minimum wage explained' },
    { href: '/guides/server-bartender-minimum-wage-ontario/', label: 'Do servers and bartenders get minimum wage in Ontario?' },
    { href: '/guides/public-holiday-pay-ontario/', label: 'Public holiday pay in Ontario for restaurant workers' },
    { href: '/guides/vacation-pay-ontario/', label: 'Vacation pay in Ontario: 4%, 6% and when you get it' },
  ];
  return (
    <nav aria-label={heading} className={`${className} rounded-lg border border-line bg-surface p-4 text-sm`}>
      <p className="font-display text-xl">{heading}</p>
      <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.href}><Link href={i.href} className="tap inline-flex items-center">{i.label}</Link></li>
        ))}
        <li><Link href="/guides/" className="tap inline-flex items-center font-bold">All guides for restaurant workers</Link></li>
      </ul>
    </nav>
  );
}
