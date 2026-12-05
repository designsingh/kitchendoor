import { bad, Env, isAdmin, jobsById, json, newId, readJson, venuesById } from '../../_shared';

/** POST /api/admin/pins { action:'add', kind:'job'|'venue', ref, days (1-30), request_id? } or { action:'remove', id }.
 *  The ref must be a real job id / venue slug from the bundled data, so we can only feature real things. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return bad('Not authorised', 401);
  const b = await readJson(request);
  if (!b) return bad('Bad request');
  const now = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 19) + 'Z';

  if (b.action === 'remove' && typeof b.id === 'string') {
    const r = await env.DB.prepare('UPDATE featured_pins SET expires_at = ?1 WHERE id = ?2 AND expires_at > ?1').bind(iso(now), b.id).run();
    return r.meta.changes ? json({ ok: true }) : bad('Not found or already expired', 404);
  }
  if (b.action !== 'add' || (b.kind !== 'job' && b.kind !== 'venue') || typeof b.ref !== 'string') return bad('Bad request');
  const ref = b.ref.trim();
  const days = typeof b.days === 'number' && Number.isInteger(b.days) && b.days >= 1 && b.days <= 30 ? b.days : 7;
  let label: string;
  if (b.kind === 'job') {
    const j = jobsById.get(ref);
    if (!j) return bad('No such job id in the current listings.');
    label = `${j.title} @ ${j.employer}`;
  } else {
    const v = venuesById.get(ref);
    if (!v) return bad('No such venue slug.');
    label = v.name;
  }
  const requestId = typeof b.request_id === 'string' && b.request_id.length <= 64 ? b.request_id : null;
  const expires = new Date(now.getTime() + days * 86_400_000);
  await env.DB.prepare('INSERT INTO featured_pins (id, kind, ref, label, request_id, starts_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(newId(), b.kind, ref, label.slice(0, 160), requestId, iso(now), iso(expires))
    .run();
  return json({ ok: true, label, expires_at: iso(expires) }, 201);
};
