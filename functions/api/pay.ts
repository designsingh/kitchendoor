import { bad, Env, json, median, PAY_FLOOR, roundQuarter } from '../_shared';

type Row = { role: string; venue_slug: string | null; wage_hourly: number | null; tips_per_shift: number | null; tipout_pct: number | null };

const agg = (rows: Row[]) => {
  const w = rows.map((r) => r.wage_hourly).filter((x): x is number => x != null);
  const t = rows.map((r) => r.tips_per_shift).filter((x): x is number => x != null);
  const o = rows.map((r) => r.tipout_pct).filter((x): x is number => x != null);
  return {
    n: w.length,
    wageMedian: w.length >= PAY_FLOOR ? roundQuarter(median(w)) : null,
    tipsMedian: t.length >= PAY_FLOOR ? roundQuarter(median(t)) : null,
    tipsN: t.length,
    tipoutMedian: o.length >= PAY_FLOOR ? Math.round(median(o)) : null,
    tipoutN: o.length,
  };
};

type DetailRow = { tip_basis: string | null; mgr_tip_share: string | null; tip_breakdown: string | null; trial_shift: string | null; pay_on_time: string | null };

/** "Reviewers say" counts for one venue. A question is included only when at least PAY_FLOOR reviewers gave a definite
 *  answer (Yes/No, or Sales/Tips); "Not sure" and skipped answers are never counted or revealed. Below the floor: null. */
const yesNo = (rows: DetailRow[], k: keyof DetailRow) => {
  const a = rows.map((r) => r[k]).filter((x) => x === 'yes' || x === 'no');
  return a.length >= PAY_FLOOR ? { n: a.length, yes: a.filter((x) => x === 'yes').length } : null;
};
const details = (rows: DetailRow[]) => {
  const b = rows.map((r) => r.tip_basis).filter((x) => x === 'sales' || x === 'tips');
  return {
    tipBasis: b.length >= PAY_FLOOR ? { n: b.length, sales: b.filter((x) => x === 'sales').length, tips: b.filter((x) => x === 'tips').length } : null,
    managersShare: yesNo(rows, 'mgr_tip_share'),
    breakdownShown: yesNo(rows, 'tip_breakdown'),
    trialShift: yesNo(rows, 'trial_shift'),
    paidOnTime: yesNo(rows, 'pay_on_time'),
  };
};

/**
 * GET /api/pay            -> city-wide (GTA) aggregates by role
 * GET /api/pay?venue=slug -> that venue's aggregates by role
 * Aggregates only, approved reviews only, a figure is shown only when it has >= PAY_FLOOR data points,
 * rounded to $0.25. Individual numbers never leave the database through this API.
 */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const venue = new URL(request.url).searchParams.get('venue');
  if (venue !== null && !/^[a-z0-9-]{1,120}$/.test(venue)) return bad('Bad venue id');
  const { results } = await env.DB.prepare(
    `SELECT role, venue_slug, wage_hourly, tips_per_shift, tipout_pct FROM reviews
     WHERE status = 'approved' AND wage_hourly IS NOT NULL ${venue ? 'AND venue_slug = ?1' : ''} LIMIT 5000`
  )
    .bind(...(venue ? [venue] : []))
    .all<Row>();
  // venue pages also get the optional "Tips and pay details" answers as floor-protected aggregates (never city-wide, never raw)
  const detailRows = venue
    ? (await env.DB.prepare(
        `SELECT tip_basis, mgr_tip_share, tip_breakdown, trial_shift, pay_on_time FROM reviews WHERE status = 'approved' AND venue_slug = ?1 LIMIT 5000`
      )
        .bind(venue)
        .all<DetailRow>()).results
    : null;
  const roles = [...new Set(results.map((r) => r.role))];
  const byRole = roles
    .map((role) => ({ role, ...agg(results.filter((r) => r.role === role)) }))
    .sort((a, b) => b.n - a.n);
  return json({
    ok: true,
    floor: PAY_FLOOR,
    scope: venue ? 'venue' : 'gta',
    totalPoints: results.length,
    // below the floor we only reveal that data is accumulating, never the figures
    roles: byRole,
    ...(detailRows ? { details: details(detailRows) } : {}),
  });
};
