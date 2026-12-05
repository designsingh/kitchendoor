import { bad, Env, isAdmin, json, readJson } from '../../_shared';

/** POST /api/admin/moderate { kind: 'review'|'suggestion'|'report'|'featured', id, action: 'approve'|'reject'|'resolve'|'contacted'|'closed' }.
 *  Changes status only. Review text is never edited. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return bad('Not authorised', 401);
  const b = await readJson(request);
  if (!b || typeof b.id !== 'string' || b.id.length > 64) return bad('Bad request');
  const now = new Date().toISOString().slice(0, 19) + 'Z';
  let stmt: D1PreparedStatement;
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
