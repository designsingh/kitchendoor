import Link from 'next/link';

const links = [
  { href: '/#rate', label: 'Rate a job' },
  { href: '/#jobs', label: 'Jobs' },
  { href: '/employers/', label: 'Employers' },
  { href: '/house-rules/', label: 'House rules' },
];

/** Minimal chrome: a wordmark and four plain links. No hamburger, no JS. */
export function Nav() {
  return (
    <header className="border-b-2 border-ink bg-cream">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1 sm:px-6 sm:py-2">
        <Link href="/" className="tap flex items-baseline gap-2 no-underline" aria-label="86list home">
          <span className="font-display text-3xl leading-none text-ink">
            <span className="text-door">86</span>list
          </span>
          <span className="font-hand hidden text-xl leading-none text-ink-muted sm:inline">
            the list they can&apos;t 86
          </span>
        </Link>
        <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-0 sm:gap-x-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="tap inline-flex items-center px-1.5 text-sm font-medium text-ink hover:text-door sm:px-2 sm:text-[15px]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
