import placeAliases from '../../lib/generated/place-aliases.json';
import {
  AGAIN, bad, choice, dsLookup, floodGuard, Env, json, newId, overLimit, publicReview, num, rateKey, rating, readJson, ReviewRow, ROLES, sourceLabel, str, TIP_BASIS, venuesById, WHENS, YNU,
} from '../_shared';

const PUBLIC_COLS =
  'id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none, scheduling, management, safety, again, body, status, created_at';

/** GET /api/reviews?venue=slug -> approved reviews for that venue.
 *  GET /api/reviews              -> board: newest approved reviews + counts. Pending/rejected never leave the DB here. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const venue = url.searchParams.get('venue');
  if (venue !== null) {
    if (!/^[a-z0-9-]{1,120}$/.test(venue)) return bad('Bad venue id');
    const { results } = await env.DB.prepare(
      `SELECT ${PUBLIC_COLS} FROM reviews WHERE venue_slug = ?1 AND status = 'approved' ORDER BY created_at DESC LIMIT 200`
    )
      .bind(venue)
      .all<ReviewRow>();
    return json({ ok: true, reviews: results.map(publicReview), count: results.length });
  }
  const [recent, counts] = await env.DB.batch([
    env.DB.prepare(`SELECT ${PUBLIC_COLS} FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 5`),
    env.DB.prepare(
      `SELECT COUNT(*) AS total, COUNT(DISTINCT COALESCE(venue_slug, suggestion_id)) AS places FROM reviews WHERE status = 'approved'`
    ),
  ]);
  const c = (counts.results[0] ?? { total: 0, places: 0 }) as { total: number; places: number };
  return json({ ok: true, recent: (recent.results as ReviewRow[]).map(publicReview), total: c.total, places: c.places });
};

/** POST /api/reviews: validate, honeypot, light rate limit, insert as pending. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const b = await readJson(request);
  if (!b) return bad('Send JSON, under 8 KB.');

  // Honeypot: real people never tick the hidden box. Pretend success so bots learn nothing.
  if (b.botcheck) return json({ ok: true, status: 'pending' }, 202);

  if (b.own_experience !== true) return bad('Please confirm this is your own experience.');
  const role = typeof b.role === 'string' && ROLES.includes(b.role) ? b.role : null;
  if (!role) return bad('Pick your role.');
  const overall = rating(b.overall);
  if (!overall) return bad('Give an overall rating from 1 to 5.');
  const again = typeof b.again === 'string' && AGAIN.includes(b.again) ? b.again : null;
  if (!again) return bad('Would you work there again? Pick one.');
  const when = b.when ? (typeof b.when === 'string' && WHENS.includes(b.when) ? b.when : undefined) : null;
  if (when === undefined) return bad('Bad "when" value.');

  const pay = rating(b.pay), scheduling = rating(b.scheduling), management = rating(b.management), safety = rating(b.safety);
  const tipsNone = b.tips === 'none';
  const tips = tipsNone ? null : rating(b.tips);
  if ([pay, tips, scheduling, management, safety].includes(undefined)) return bad('Ratings must be 1 to 5.');
  const body = str(b.text, 600);
  if (body === undefined) return bad('Keep the text under 600 characters.');
  if (body && /https?:\/\/|www\./i.test(body)) return bad('No links in reviews, please.');

  // Optional pay data. Shown only as aggregates (see /api/pay); never next to the review text.
  const wage = num(b.wage_hourly, 10, 200), tipsShift = num(b.tips_per_shift, 0, 2000), tipout = num(b.tipout_pct, 0, 50, 1);
  const year = num(b.worked_year, 2015, new Date().getUTCFullYear(), 0);
  if ([wage, tipsShift, tipout, year].includes(undefined)) {
    return bad('Check the pay fields: wage $10-$200/hr, tips $0-$2000 per shift, tip-out 0-50%, year 2015 or later.');
  }
  // Optional "Tips and pay details" (all skippable). Shown only as per-venue aggregates (see /api/pay), never next to the review text.
  const tipBasis = choice(b.tip_basis, TIP_BASIS);
  const mgrShare = choice(b.mgr_tip_share, YNU);
  const tipBreakdown = choice(b.tip_breakdown, YNU);
  const trialShift = choice(b.trial_shift, YNU);
  const onTime = choice(b.pay_on_time, YNU);
  const trialHoursRaw = num(b.trial_hours, 0.5, 40, 1);
  if ([tipBasis, mgrShare, tipBreakdown, trialShift, onTime].includes(undefined)) return bad('One of the tips and pay answers was not recognised. Pick again, or skip it.');
  if (trialHoursRaw === undefined) return bad('Trial shift hours: enter a number from 0.5 to 40, or skip it.');
  const trialHours = trialShift === 'yes' ? trialHoursRaw : null; // hours only mean something if they did ask for a trial
  const src = sourceLabel(b.from);

  // Venue: a listed one (validated against the deployed venue list) or a new suggestion.
  let venueSlug: string | null = null;
  let venueName: string;
  let snapshot: string | null = null;
  let newVenue: { name: string; area: string; address: string | null } | null = null;
  // a stale page may still send a directory id that was merged into a job/review venue: use the canonical venue key
  if (typeof b.venue_id === 'string') b.venue_id = (placeAliases as Record<string, string>)[b.venue_id] ?? b.venue_id;
  if (typeof b.venue_id === 'string' && b.venue_id) {
    const v = venuesById.get(b.venue_id);
    if (v) {
      venueSlug = v.id;
      venueName = v.name;
      snapshot = JSON.stringify({ id: v.id, name: v.name, location: v.location, officialSite: (v as { officialSite?: string | null }).officialSite ?? null, sources: (v as { sources?: string[] }).sources ?? [] });
    } else {
      // not a job/reviewed venue: look it up in the DineSafe directory (static shards)
      const d = await dsLookup(env, request, b.venue_id);
      if (!d) return bad("We couldn't find that place. Refresh the page and try again.");
      venueSlug = d.id;
      venueName = d.n;
      snapshot = JSON.stringify({
        id: d.id, name: d.n,
        location: { city: 'Toronto', neighbourhood: null, street: d.st || null, postalCode: d.p ?? null },
        officialSite: null, sources: ['City of Toronto DineSafe'],
      });
    }
  } else {
    const nv = (b.new_venue ?? {}) as Record<string, unknown>;
    const name = str(nv.name, 80), area = str(nv.area, 60), address = str(nv.address, 120);
    if (!name || name.length < 2) return bad('Add the name of the place.');
    if (!area || area.length < 2) return bad('Add the neighbourhood or city.');
    if (address === undefined) return bad('Address is too long.');
    newVenue = { name, area, address };
    venueName = name;
  }

  const key = await rateKey(request, env);
  if (await floodGuard(env, 'reviews', 60, 10)) return bad('We are getting a lot of submissions right now. Try again in a few minutes.', 429);
  if ((await overLimit(env, 'reviews', key, 5, 60)) || (await overLimit(env, 'reviews', key, 15, 24 * 60))) {
    return bad("That's a lot of reviews from one connection. Take a breather and try later.", 429);
  }

  const id = newId();
  const stmts: D1PreparedStatement[] = [];
  let suggestionId: string | null = null;
  if (newVenue) {
    suggestionId = newId();
    stmts.push(
      env.DB.prepare('INSERT INTO venue_suggestions (id, name, area, address, rl_key) VALUES (?1, ?2, ?3, ?4, ?5)').bind(
        suggestionId, newVenue.name, newVenue.area, newVenue.address, key
      )
    );
  }
  stmts.push(
    env.DB.prepare(
      `INSERT INTO reviews (id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none,
         scheduling, management, safety, again, body, own_experience, rl_key, venue_snapshot,
         wage_hourly, tips_per_shift, tipout_pct, worked_year, src,
         tip_basis, mgr_tip_share, tip_breakdown, trial_shift, trial_hours, pay_on_time)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, 1, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, ?27, ?28)`
    ).bind(id, venueSlug, suggestionId, venueName, role, when, overall, pay, tips, tipsNone ? 1 : 0, scheduling, management, safety, again, body, key, snapshot, wage, tipsShift, tipout, year, src,
      tipBasis, mgrShare, tipBreakdown, trialShift, trialHours, onTime)
  );
  await env.DB.batch(stmts);
  return json({ ok: true, id, status: 'pending' }, 201);
};
