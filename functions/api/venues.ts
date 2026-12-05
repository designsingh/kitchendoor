import { floodGuard, bad, Env, json, newId, overLimit, rateKey, readJson, str } from '../_shared';

/** POST /api/venues: suggest a place that isn't listed (without a review). Stored as pending. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const b = await readJson(request);
  if (!b) return bad('Send JSON, under 8 KB.');
  if (b.botcheck) return json({ ok: true, status: 'pending' }, 202);
  const name = str(b.name, 80), area = str(b.area, 60), address = str(b.address, 120);
  if (!name || name.length < 2) return bad('Add the name of the place.');
  if (!area || area.length < 2) return bad('Add the neighbourhood or city.');
  if (address === undefined) return bad('Address is too long.');
  const key = await rateKey(request, env);
  if (await floodGuard(env, 'venue_suggestions', 30, 10)) return bad('We are getting a lot of submissions right now. Try again in a few minutes.', 429);
  if (await overLimit(env, 'venue_suggestions', key, 5, 60)) return bad('Too many suggestions from one connection. Try later.', 429);
  const id = newId();
  await env.DB.prepare('INSERT INTO venue_suggestions (id, name, area, address, rl_key) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind(id, name, area, address, key)
    .run();
  return json({ ok: true, id, status: 'pending' }, 201);
};
