import { Env, json } from '../_shared';

/** GET /api/pins: currently active featured pins (job ids and venue slugs). Expiry is enforced here, live. */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const now = new Date().toISOString().slice(0, 19) + 'Z';
  const { results } = await env.DB.prepare(
    `SELECT kind, ref FROM featured_pins WHERE starts_at <= ?1 AND expires_at > ?1 ORDER BY created_at DESC LIMIT 100`
  )
    .bind(now)
    .all<{ kind: string; ref: string }>();
  return json(
    {
      ok: true,
      jobs: results.filter((r) => r.kind === 'job').map((r) => r.ref),
      venues: results.filter((r) => r.kind === 'venue').map((r) => r.ref),
    },
    200,
    { 'cache-control': 'public, max-age=60' }
  );
};
