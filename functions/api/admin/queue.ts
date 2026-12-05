import { bad, Env, isAdmin, json } from '../../_shared';

/** GET /api/admin/queue: pending reviews, pending venue suggestions, open reports. Admin key required. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return bad('Not authorised', 401);
  const [reviews, suggestions, reports, counts] = await env.DB.batch([
    env.DB.prepare(
      `SELECT id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none, scheduling,
              management, safety, again, body, status, created_at FROM reviews WHERE status = 'pending' ORDER BY created_at ASC LIMIT 100`
    ),
    env.DB.prepare(`SELECT id, name, area, address, status, created_at FROM venue_suggestions WHERE status = 'pending' ORDER BY created_at ASC LIMIT 100`),
    env.DB.prepare(`SELECT id, review_id, venue, reason, contact, status, created_at FROM reports WHERE status = 'open' ORDER BY created_at ASC LIMIT 100`),
    env.DB.prepare(`SELECT status, COUNT(*) AS n FROM reviews GROUP BY status`),
  ]);
  return json({
    ok: true,
    reviews: reviews.results,
    suggestions: suggestions.results,
    reports: reports.results,
    counts: counts.results,
  });
};
