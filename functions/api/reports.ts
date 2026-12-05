import { floodGuard, bad, Env, json, newId, overLimit, rateKey, readJson, str } from '../_shared';

/** POST /api/reports: report / dispute / takedown request for a review. Goes to the admin queue. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const b = await readJson(request);
  if (!b) return bad('Send JSON, under 8 KB.');
  if (b.botcheck) return json({ ok: true }, 202);
  const reviewId = str(b.review_id, 64), venue = str(b.venue, 120), reason = str(b.reason, 1000), contact = str(b.contact, 200);
  if (reviewId === undefined || venue === undefined || contact === undefined) return bad('Something is too long.');
  if (!reason || reason.length < 5) return bad('Tell us which review and what rule it breaks.');
  const key = await rateKey(request, env);
  if (await floodGuard(env, 'reports', 30, 10)) return bad('We are getting a lot of submissions right now. Try again in a few minutes.', 429);
  if (await overLimit(env, 'reports', key, 5, 60)) return bad('Too many reports from one connection. Try later.', 429);
  const id = newId();
  await env.DB.prepare('INSERT INTO reports (id, review_id, venue, reason, contact, rl_key) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(id, reviewId, venue, reason, contact, key)
    .run();
  return json({ ok: true, id }, 201);
};
