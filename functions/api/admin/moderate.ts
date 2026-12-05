import { bad, Env, isAdmin, json, readJson, slugify } from '../../_shared';

/** POST /api/admin/moderate { kind: 'review'|'suggestion'|'report'|'featured', id, action: 'approve'|'reject'|'resolve'|'contacted'|'closed' }.
 *  Changes status only. Review text is never edited. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return bad('Not authorised', 401);
  const b = await readJson(request);
  if (!b || typeof b.id !== 'string' || b.id.length > 64) return bad('Bad request');
  const now = new Date().toISOString().slice(0, 19) + 'Z';
  let stmt: D1PreparedStatement;
  if (b.kind === 'suggestion' && b.action === 'approve') {
    // Approving a suggested place gives it a venue slug; reviews written for it move onto that slug,
    // and the next sync (scripts/sync-reviewed-venues.mjs) + deploy builds its page.
    const s = await env.DB.prepare(`SELECT id, name, area, address, status FROM venue_suggestions WHERE id = ?1`).bind(b.id).first<{ id: string; name: string; area: string; address: string | null; status: string }>();
    if (!s) return bad('Not found', 404);
    const slug = `u-${slugify(s.name)}-${s.id.slice(0, 6)}`;
    const snapshot = JSON.stringify({ id: slug, name: s.name, location: { city: s.area, neighbourhood: null, street: s.address, postalCode: null }, officialSite: null, sources: ['Added by workers, confirmed by 86list'], userAdded: true });
    await env.DB.batch([
      env.DB.prepare(`UPDATE venue_suggestions SET status = 'approved', slug = ?1, moderated_at = ?2 WHERE id = ?3`).bind(slug, now, s.id),
      env.DB.prepare(`UPDATE reviews SET venue_slug = ?1, suggestion_id = NULL, venue_snapshot = ?2 WHERE suggestion_id = ?3`).bind(slug, snapshot, s.id),
    ]);
    return json({ ok: true, slug });
  }
  if ((b.kind === 'review' || b.kind === 'suggestion') && (b.action === 'approve' || b.action === 'reject')) {
    const table = b.kind === 'review' ? 'reviews' : 'venue_suggestions';
    const status = b.action === 'approve' ? 'approved' : 'rejected';
    stmt = env.DB.prepare(`UPDATE ${table} SET status = ?1, moderated_at = ?2 WHERE id = ?3`).bind(status, now, b.id);
  } else if (b.kind === 'featured' && (b.action === 'contacted' || b.action === 'closed')) {
    stmt = env.DB.prepare(`UPDATE featured_requests SET status = ?1, updated_at = ?2 WHERE id = ?3`).bind(b.action, now, b.id);
  } else if (b.kind === 'report' && b.action === 'resolve') {
    stmt = env.DB.prepare(`UPDATE reports SET status = 'resolved', resolved_at = ?1 WHERE id = ?2`).bind(now, b.id);
  } else {
    return bad('Bad kind/action');
  }
  const r = await stmt.run();
  if (!r.meta.changes) return bad('Not found', 404);
  return json({ ok: true });
};
