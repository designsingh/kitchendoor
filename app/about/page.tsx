import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { JsonLd } from '@/components/JsonLd';
import { LastUpdated } from '@/components/AnswerBlocks';
import { breadcrumbLd, orgRef } from '@/lib/jsonld';
import { PAGE_DATES } from '@/lib/page-dates';
import { abs, pageMeta } from '@/lib/site';
import { DS_DATASET_URL, DS_LICENCE_URL } from '@/lib/directory';

const PATH = '/about/';
const TITLE = 'About 86list: reviews, pay data and who runs it';
const DESCRIPTION =
  '86list is a free, ad-free site for Toronto and GTA restaurant workers: anonymous workplace reviews, pay by role and real job postings. Who runs it, how every review is moderated, and the public sources behind the jobs and venue data.';

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

export default function AboutPage() {
  const aboutLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': abs(PATH),
    url: abs(PATH),
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: 'en-CA',
    dateModified: PAGE_DATES.about.modified,
    isPartOf: { '@id': abs('/#website') },
    about: orgRef,
    publisher: orgRef,
  };
  return (
    <SiteShell>
      <JsonLd data={[breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About', path: PATH }]), aboutLd]} />
      <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl">About 86list</h1>
        <LastUpdated date={PAGE_DATES.about.modified} />
        <p className="mt-4 text-lg">
          <strong>86list is a free website where Toronto and GTA hospitality workers rate the places they have worked,
          compare pay by role, and find real job postings.</strong> It is run by a small independent team in Toronto. It
          has no ads, no sign-up and no paid placement in its reviews.
        </p>

        <h2 className="mt-8 font-display text-2xl">Why it exists</h2>
        <p className="mt-2">
          Before you take a restaurant job you usually want to know the wage, how tips and tip-out really work, how the
          schedule is handled and what the management is like. Today that answer lives in group chats. 86list puts it in
          one place, written by the people who worked there. The name comes from kitchen slang: to &quot;86&quot; something
          is to take it off the menu. 86list is a separate site from the hospitality job board 86Network.
        </p>

        <h2 className="mt-8 font-display text-2xl">What you can do here</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li><Link href="/#rate">Rate a place you have worked</Link> in about a minute, anonymously.</li>
          <li><Link href="/pay/">See pay by role</Link>: posted wages today, and worker-reported medians once enough people share.</li>
          <li><Link href="/jobs/">Browse real jobs</Link> in Toronto and the GTA, linked to the original posting.</li>
          <li>Read plain-English guides: <Link href="/guides/tip-out-ontario/">tip-out in Ontario</Link>, <Link href="/guides/restaurant-breaks-cut-shifts-overtime-ontario/">breaks, cut shifts and overtime</Link>, and <Link href="/guides/restaurant-jobs-toronto/">how to get a restaurant job in Toronto</Link>.</li>
        </ul>

        <h2 id="moderation" className="mt-8 font-display text-2xl">How reviews are moderated</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>Reviews are anonymous. We do not ask for a name, email or account.</li>
          <li><strong>A person reads every review before it goes up.</strong> Nothing is published automatically.</li>
          <li>We never edit the words of a review. It is published as written, or it is not published.</li>
          <li>The same rules apply to everyone. We do not remove a review because it is negative or promote one because it is positive.</li>
          <li>Reviews that name coworkers or managers, include links or contact details, accuse named people of crimes, or are about the wrong place do not go up.</li>
          <li>Owners and anyone named in a review can <Link href="/takedown/">report a review or ask for a takedown</Link>. A person reads every report.</li>
          <li>Reviews are one person&apos;s experience, not verified facts and not 86list&apos;s opinion. Pay figures are self-reported, and a median is shown only once at least 5 people in the same role have shared.</li>
        </ul>
        <p className="mt-3 text-sm">
          The full rules are on the <Link href="/house-rules/">house rules</Link> page, and what we collect (and do not)
          is on the <Link href="/privacy/">privacy</Link> page.
        </p>

        <h2 id="data" className="mt-8 font-display text-2xl">Where the data comes from</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>
            <strong>Job postings:</strong> the Government of Canada <a href="https://www.jobbank.gc.ca/" target="_blank" rel="noopener noreferrer">Job Bank</a> and
            employers&apos; own careers pages. Every listing links back to the original posting, shows pay only as the
            employer stated it, and is refreshed daily. Expired postings are taken down.
          </li>
          <li>
            <strong>Venue directory and health inspections:</strong> the City of Toronto&apos;s{' '}
            <a href={DS_DATASET_URL} target="_blank" rel="noopener noreferrer">DineSafe</a> open data (Toronto Public Health), used under the{' '}
            <a href={DS_LICENCE_URL} target="_blank" rel="noopener noreferrer">Open Government Licence – Toronto</a>. 86list is not affiliated with or endorsed by the City of Toronto.
          </li>
          <li>
            <strong>Workplace reviews and pay:</strong> submitted by workers on 86list. Nothing on the site is copied from
            social media or other review sites, and we do not publish made-up reviews or sample data.
          </li>
          <li>
            <strong>Guest ratings:</strong> where shown, a venue&apos;s public Google Maps rating is fetched live next to the
            staff view and is not stored by 86list.
          </li>
          <li>
            <strong>Legal guides:</strong> written from the Government of Ontario&apos;s own Employment Standards Act
            guide and other official sources, linked inline. They are general information, not legal advice.
          </li>
        </ul>

        <h2 className="mt-8 font-display text-2xl">Get in touch</h2>
        <p className="mt-2">
          To report a review, ask for a takedown or tell us about a fake job posting, use the forms on the{' '}
          <Link href="/takedown/">takedowns &amp; contact</Link> and <Link href="/fraud-policy/">fake jobs</Link> pages.
          Employers can see <Link href="/employers/">what is on offer for employers</Link>.
        </p>
      </article>
    </SiteShell>
  );
}
