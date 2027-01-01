/** Real publish / last-edit dates (YYYY-MM-DD, Toronto) for the evergreen pages. Bump `modified` whenever the copy or the
 *  facts on a guide change; it feeds both the visible "Last updated" line and dateModified in the page's JSON-LD.
 *  Pages built from the daily data refresh (pay, jobs) use `dataDate` from lib/seo.ts instead. */
export const PAGE_DATES = {
  tipOut: { published: '2026-12-09', modified: '2026-12-09' },
  restaurantJobs: { published: '2026-12-09', modified: '2026-12-09' },
  trialPay: { published: '2026-12-10', modified: '2026-12-30' },
  breaksOvertime: { published: '2026-12-16', modified: '2026-12-16' },
  minWage: { published: '2026-12-10', modified: '2026-12-10' },
  serverMinWage: { published: '2026-12-31', modified: '2026-12-31' },
  holidayPay: { published: '2027-01-01', modified: '2027-01-01' },
  vacationPay: { published: '2027-01-01', modified: '2027-01-01' },
  about: { published: '2026-12-09', modified: '2026-12-09' },
} as const;
