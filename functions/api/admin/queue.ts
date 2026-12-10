import { bad, Env, isAdmin, json } from '../../_shared';

/** GET /api/admin/queue: pending reviews, pending venue suggestions, open reports. Admin key required. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return bad('Not authorised', 401);
  const [reviews, suggestions, reports, counts, featured, pins, srcs] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none, scheduling,
              management, safety, again, body, status, created_at, wage_hourly, tips_per_shift, tipout_pct, worked_year, src,
              tip_basis, mgr_tip_share, tip_breakdown, trial_shift, trial_hours, pay_on_time FROM reviews WHERE status = 'pending' ORDER BY created_at ASC LIMIT 100`
    ),
    env.DB.prepare(`SELECT id, name, area, address, status, created_at FROM venue_suggestions WHERE status = 'pending' ORDER BY created_at ASC LIMIT 100`),
    env.DB.prepare(`SELECT id, review_id, venue, reason, contact, status, created_at FROM reports WHERE status = 'open' ORDER BY created_at ASC LIMIT 100`),
    env.DB.prepare(`SELECT status, COUNT(*) AS n FROM reviews GROUP BY status`),
    env.DB.prepare(
      `SELECT id, business_name, contact_name, contact_email, phone, job_title, role, job_link, notes, status, created_at
       FROM featured_requests WHERE status IN ('pending', 'contacted') ORDER BY status ASC, created_at ASC LIMIT 100`
    ),
    env.DB.prepare(`SELECT id, kind, ref, label, starts_at, expires_at FROM featured_pins WHERE expires_at > ?1 ORDER BY expires_at ASC LIMIT 100`).bind(new Date().toISOString().slice(0, 19) + 'Z'),
    env.DB.prepare(`SELECT COALESCE(src, '(none)') AS source, COUNT(*) AS n, SUM(status = 'approved') AS approved FROM reviews GROUP BY src ORDER BY n DESC LIMIT 20`),
  ]);
  return json({
    ok: true,
    reviews: reviews.results,
    suggestions: suggestions.results,
    reports: reports.results,
    counts: counts.results,
    pins: pins.results,
    sources: srcs.results,
    featured: featured.results,
  });
};
