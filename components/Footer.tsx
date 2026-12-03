import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface-2">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl text-ink">Kitchen Door</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Workplace intel from people who work the line. Toronto &amp; GTA hospitality only.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">Explore</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            <li>
              <Link href="/" className="hover:text-door">
                Jobs &amp; venues
              </Link>
            </li>
            <li>
              <Link href="/employers" className="hover:text-door">
                For employers
              </Link>
            </li>
            <li>
              <Link href="/fraud-policy" className="hover:text-door">
                Fraud policy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">About</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Owner: Preet Singh. Local/staging MVP — sample data only. Ontario ESA job posting
            platform compliance includes fraud reporting on every listing.
          </p>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-ink-muted">
        © 2026 Kitchen Door. Sample data for demonstration.
      </div>
    </footer>
  );
}
