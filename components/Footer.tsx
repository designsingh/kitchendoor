import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface-2">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl text-ink">86list</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            The list they can&apos;t 86. Workplace intel from people who work the line. Toronto &amp; GTA hospitality only.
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
            Preview. Job listings are real public postings from Job Bank (Government of Canada) and
            employer careers sites, linked to the original. Every listing has a fraud report link.
          </p>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-ink-muted">
        © 2026 86list. Preview: reviews open soon.
      </div>
    </footer>
  );
}
