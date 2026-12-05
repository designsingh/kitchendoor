import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { Doodle } from '@/components/Doodle';
import { TapeNote } from '@/components/TapeNote';

export const metadata = { title: "86'd: page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6 sm:py-16">
        <Doodle name="rat" size={176} className="mx-auto text-ink" />
        <p className="mt-4 font-hand text-3xl leading-none text-door">behind! (that&apos;s the head chef, he&apos;s a rat)</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl">86&apos;d. That page isn&apos;t on the menu.</h1>
        <p className="mt-4">The link might be old, or somebody fat-fingered the order. Nothing&apos;s burning. Try one of these:</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 font-bold">
          <li><Link href="/#rate" className="tap inline-flex items-center">Leave a ticket</Link></li>
          <li><Link href="/jobs/" className="tap inline-flex items-center">See jobs</Link></li>
          <li><Link href="/places/" className="tap inline-flex items-center">Browse every place</Link></li>
        </ul>
        <TapeNote right className="mt-8">in the weeds? so is he. heard, chef.</TapeNote>
      </div>
    </SiteShell>
  );
}
