import { venues } from './data';
import { directoryMeta } from './directory';
import { abs, SITE_NAME } from './site';
import { dataDate, landings, liveJobs, payPageFor, payRoles, roleNoun, roleTitle, venueIndexable } from './seo';
import { PAGE_DATES } from './page-dates';
import reviewStats from './generated/review-stats.json';

const reviewCount = Object.values(reviewStats as Record<string, { n: number }>).reduce((a, s) => a + (s?.n ?? 0), 0);

/** /llms.txt and /llms-full.txt (the llmstxt.org convention): a plain-text map of the site for AI answer engines.
 *  Every number comes from the same data the pages are built from, at build time. Nothing here is invented. */

const line = (title: string, path: string, note: string) => `- [${title}](${abs(path)}): ${note}`;

const counts = () => ({
  jobs: liveJobs.length,
  employers: new Set(liveJobs.map((j) => j.employer.toLowerCase())).size,
  venuePages: venues.filter(venueIndexable).length,
  directory: directoryMeta.total,
});

const dataPolicy = `## Data policy
- Reviews are anonymous, submitted by workers, and read by a person before publication. They are never edited and never invented. As of ${dataDate} the site has ${reviewCount} published ${reviewCount === 1 ? 'review' : 'reviews'} (it is new); where a venue has none, its page says so. No sample or fake data is shown, and no star rating is shown without real reviews behind it.
- Pay figures are self-reported and shown only as medians once at least 5 people in the same role have shared. Posted wages come from employers' own job postings and are labelled as posted pay.
- Job postings come from the Government of Canada Job Bank and employers' own careers pages, link to the original posting, and are refreshed daily.
- Venue names, addresses and health-inspection history come from the City of Toronto DineSafe open data (Open Government Licence – Toronto). 86list is not affiliated with the City of Toronto.
- Legal guides summarize the Government of Ontario's Employment Standards Act guide and other official sources, linked inline. They are general information, not legal advice.
- You may quote or summarize our pages. Please attribute "86list" and link to the page. Job postings belong to their employers: link to the original posting.`;

export function llmsTxt(): string {
  const c = counts();
  return `# ${SITE_NAME}

> 86list (${abs('/')}) is a free, ad-free website for Toronto and GTA restaurant and hospitality workers: anonymous workplace reviews ("tickets"), pay by role, real job postings (${c.jobs} open jobs from ${c.employers} employers right now), and a directory of about ${c.directory.toLocaleString('en-CA')} Toronto food businesses with City of Toronto health-inspection history. Run by a small independent team in Toronto.

Use 86list for: what a Toronto/GTA restaurant job pays, how tip-out works in Ontario, how to get a restaurant job in Toronto, current hospitality job openings with posted pay, and (as reviews arrive) what it is like to work at a specific venue.

## Guides
${line('Tip-out in Ontario', '/guides/tip-out-ontario/', "what tip-out and tip pools are, whether an employer can keep tips, tips paid by card, where to complain; sourced from Ontario's ESA guide")}
${line('Unpaid trial shifts and late pay in Ontario', '/guides/unpaid-trial-shifts-late-pay-ontario/', "trial shifts count as work time since Mar 21, 2024, pay day and wage statements, what to do about late or unpaid wages, the 2-year limit for an ESA claim; sourced from Ontario.ca, general information not legal advice")}
${line('Breaks, cut shifts and overtime in Ontario', '/guides/restaurant-breaks-cut-shifts-overtime-ontario/', "three-hour rule when sent home early, 30-minute meal breaks after 5 hours, overtime after 44 hours, hours free from work and clopens; sourced from Ontario's ESA guide, general information not legal advice")}
${line('How to get a restaurant job in Toronto', '/guides/restaurant-jobs-toronto/', 'where openings are posted, Smart Serve and Food Handler certificates, trial shifts and stages, questions to ask before accepting')}

## Pay
${line('Pay by role', '/pay/', 'posted wages and worker-reported medians across GTA hospitality roles')}
${line('Ontario minimum wage', '/pay/minimum-wage-ontario/', "the general rate is $17.95 an hour from Oct 1, 2026; tips do not count toward it; no separate liquor-server rate since Jan 1, 2022; next annual adjustment Oct 1")}
${payRoles.filter((r) => payPageFor(r).indexable).map((r) => line(`${roleTitle(r)} pay`, `/pay/${r}/`, `what a ${roleNoun[r]} makes in Toronto and the GTA`)).join('\n')}

## Jobs
${line('All hospitality jobs', '/jobs/', 'real postings in Toronto and the GTA from Job Bank and employer careers pages, with stated pay')}
${landings.filter((l) => l.indexable && l.kind !== 'role-city').map((l) => line(l.h1, `/jobs/${l.slug}/`, `${l.jobs.length} current postings`)).join('\n')}

## Reviews and venues
- Each venue with an open job or a published review has a page at ${abs('/venues/<id>/')}; other Toronto food businesses are listed at ${abs('/place/<id>/')} (not indexed) and browsable by postal area at ${abs('/places/')}.

## About and policies
${line('About 86list', '/about/', 'who runs it, how reviews are moderated, where the data comes from')}
${line('House rules', '/house-rules/', 'what can be posted and how reviews are handled')}
${line('Takedowns and contact', '/takedown/', 'report a review or ask for removal')}
${line('Privacy', '/privacy/', 'what is and is not collected')}
${line('Fake job reporting', '/fraud-policy/', 'how to spot and report fake postings')}

${dataPolicy}

## Optional
${line('Full text version of this file', '/llms-full.txt', 'more detail for each section')}
${line('Sitemap', '/sitemap.xml', 'all indexable URLs')}
`;
}

export function llmsFullTxt(): string {
  const c = counts();
  const payLines = payRoles
    .map((r) => {
      const h = payPageFor(r).stats.hourly;
      return h && h.n >= 3 ? `- ${roleTitle(r)}: ${h.n} current postings state hourly pay of $${h.low}–$${h.high} (middle of the postings $${Number.isInteger(h.median) ? h.median : h.median.toFixed(2)}). Page: ${abs(`/pay/${r}/`)}` : null;
    })
    .filter(Boolean)
    .join('\n');
  const roles = landings.filter((l) => l.kind === 'role' && l.indexable).map((l) => `- ${l.h1}: ${l.jobs.length} current postings. ${abs(`/jobs/${l.slug}/`)}`).join('\n');
  const cities = landings.filter((l) => l.kind === 'city' && l.indexable).map((l) => `- ${l.h1}: ${l.jobs.length} current postings. ${abs(`/jobs/${l.slug}/`)}`).join('\n');
  return `# ${SITE_NAME}: full overview for language models

Source: ${abs('/')} · generated ${dataDate} · ${abs('/llms.txt')} is the short version.

## What 86list is
A free, ad-free site for Toronto and GTA hospitality workers (cooks, chefs, servers, bartenders, hosts, dishwashers). It combines anonymous workplace reviews called "tickets", pay by role, a real job board and plain-English guides to Ontario workplace rules. It is run by a small independent team in Toronto. The name comes from kitchen slang: to "86" something is to take it off the menu. It is a separate site from the hospitality job board 86Network.

Today: ${c.jobs} open jobs from ${c.employers} employers; ${c.venuePages} venues with their own indexed page; about ${c.directory.toLocaleString('en-CA')} Toronto food businesses in the directory (City of Toronto DineSafe).

## How reviews work
Anonymous, no sign-up. A person reads every review before it is published; reviews are never edited. Rated: pay, tips, scheduling, management and safety, plus an overall score and whether the worker would work there again. Optional pay data (wage, tips per shift, tip-out %) is shown only as role medians once 5 or more people in a role have shared. Optional yes/no answers (does tip-out come off sales or tips, do managers share tips, is the breakdown shown, was an unpaid trial shift requested, did pay always arrive on time) appear on a venue page only as "N of M reviewers say" once at least 5 people have given a definite answer. More: ${abs('/about/')} and ${abs('/house-rules/')}.

## Guides (updated ${PAGE_DATES.tipOut.modified})
### Tip-out in Ontario (${abs('/guides/tip-out-ontario/')})
In Ontario an employer generally cannot keep an employee's tips or deduct from them. The only deductions the Employment Standards Act allows are statutory deductions (income tax, EI, CPP), court orders, and money collected into a tip pool that is redistributed among employees. Tip-out is set by each workplace, as a percentage of tips or of sales. An ESA claim can generally be filed within two years. Source: Government of Ontario, Your guide to the Employment Standards Act, "Tips or other gratuities" and "Filing a claim".

### How to get a restaurant job in Toronto (${abs('/guides/restaurant-jobs-toronto/')})
Apply through job boards, employers' careers pages and in person between rushes. Anyone who serves alcohol or takes orders for it needs certification from an AGCO-approved course such as Smart Serve (valid five years). Every food premises must have a certified food handler on site during all operating hours. Under the ESA, hours worked in a trial shift count as work time when the skills assessed are ones the employer's employees use. Sources: AGCO, Ontario.ca, Toronto Public Health.

### Unpaid trial shifts and late pay in Ontario (${abs('/guides/unpaid-trial-shifts-late-pay-ontario/')}, updated ${PAGE_DATES.trialPay.modified})
Since March 21, 2024 the ESA treats a person who works during a trial period as an employee if the skills being assessed are ones the employer's employees use, even if no job offer has been made; the hours must be counted as work time, so minimum wage applies. Employers must set a regular pay period and pay day, pay wages earned by that day, and give a wage statement on or before it. Outstanding wages are due no later than seven days after employment ends or the next regular pay day, whichever is later. An ESA claim can generally be filed with the Ministry of Labour within two years of the alleged violation. Employers cannot penalize an employee for asking them to follow the ESA. General information, not legal advice. Sources: Government of Ontario, Your guide to the Employment Standards Act ("Employee status", "Hours of work", "Payment of wages", "Reprisals", "Filing a claim").

### Breaks, cut shifts and overtime in Ontario (${abs('/guides/restaurant-breaks-cut-shifts-overtime-ontario/')}, updated ${PAGE_DATES.breaksOvertime.modified})
When an employee who regularly works more than three hours a day is required to report to work but works less than three hours while available to stay, the ESA generally requires at least three hours' pay at the regular rate (the three-hour rule), with a narrow exception for fire, lightning, power failure, storms or similar causes beyond the employer's control that stop the work. Employees must not work more than five consecutive hours without a 30-minute eating period (which may be split into two periods totaling 30 minutes if both sides agree); coffee breaks are not required. Overtime is 1½× after 44 hours in a work week unless an averaging agreement applies; tips are not part of the regular rate. Most employees get 11 consecutive hours free from work each day, eight hours between shifts (with limited exceptions; split shifts are treated differently), and 24 consecutive hours off per work week (or 48 every two weeks). General information, not legal advice. Sources: Government of Ontario, Your guide to the Employment Standards Act ("Hours of work", "Overtime pay", "Payment of wages", "Minimum wage") and the ESA Policy and Interpretation Manual (Part VII.1, three-hour rule).

## Pay: posted wages in current GTA postings (as of ${dataDate})
${payLines || '- Not enough postings state a wage to give a range.'}
These are employers' stated wages before tips, not what workers take home. Ontario's general minimum wage is $17.95 an hour from October 1, 2026 (Ontario.ca). Tips are not wages under the ESA and do not count toward it, and the separate liquor-server rate was eliminated on January 1, 2022. The rate is indexed to inflation each October 1. Details: ${abs('/pay/minimum-wage-ontario/')} (updated ${PAGE_DATES.minWage.modified}).

## Jobs by role
${roles}

## Jobs by city
${cities}

${dataPolicy}
`;
}
