import Link from 'next/link';
import { TapeNote } from '@/components/TapeNote';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface-2">
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl">
            <span className="text-door">86</span>list
          </p>
          <p className="mt-2 max-w-sm leading-relaxed">
            Made for people who work the line and the floor in Toronto and the GTA. Rate your
            restaurant job. Find out what it&apos;s really like before you start. Be kind, be
            specific, behind!
          </p>
        </div>
        <ul className="space-y-1">
          <li className="font-bold">Around the kitchen</li>
          <li><Link href="/#rate" className="tap inline-flex items-center">Rate a job (60 sec)</Link></li>
          <li><Link href="/#jobs" className="tap inline-flex items-center">Jobs</Link></li>
          <li><Link href="/pay/" className="tap inline-flex items-center">Pay by role</Link></li>
          <li><Link href="/guides/unpaid-trial-shifts-late-pay-ontario/" className="tap inline-flex items-center">Unpaid trial shifts &amp; late pay (guide)</Link></li>
          <li><Link href="/guides/tip-out-ontario/" className="tap inline-flex items-center">Tip-out in Ontario (guide)</Link></li>
          <li><Link href="/guides/restaurant-jobs-toronto/" className="tap inline-flex items-center">Getting a restaurant job (guide)</Link></li>
          <li><Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/" className="tap inline-flex items-center">Breaks, cut shifts &amp; overtime (guide)</Link></li>
          <li><Link href="/guides/server-bartender-minimum-wage-ontario/" className="tap inline-flex items-center">Server &amp; bartender minimum wage (guide)</Link></li>
          <li><Link href="/guides/public-holiday-pay-ontario/" className="tap inline-flex items-center">Public holiday pay (guide)</Link></li>
          <li><Link href="/guides/vacation-pay-ontario/" className="tap inline-flex items-center">Vacation pay (guide)</Link></li>
          <li><Link href="/guides/" className="tap inline-flex items-center">All guides</Link></li>
          <li><Link href="/employers/" className="tap inline-flex items-center">For employers</Link></li>
        </ul>
        <ul className="space-y-1">
          <li className="font-bold">Fine print</li>
          <li><Link href="/about/" className="tap inline-flex items-center">About 86list</Link></li>
          <li><Link href="/house-rules/" className="tap inline-flex items-center">House rules</Link></li>
          <li><Link href="/takedown/" className="tap inline-flex items-center">Takedowns &amp; contact</Link></li>
          <li><Link href="/privacy/" className="tap inline-flex items-center">Privacy</Link></li>
          <li><Link href="/fraud-policy/" className="tap inline-flex items-center">Report a fake job (ESA)</Link></li>
        </ul>
      </div>
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-4 px-4 pb-6 sm:px-6">
        <TapeNote className="text-base">no ads. no names. no snitching on you. wipe down your station.</TapeNote>
      </div>
      <div className="border-t border-line px-4 py-4 text-center text-xs text-ink-muted">
        © 2026 86list · Job listings are real public postings (Job Bank and employer careers pages),
        linked to the original · Reviews are individual opinions, not verified facts · Inspection data: City of Toronto DineSafe, Open Government Licence – Toronto.
      </div>
    </footer>
  );
}
