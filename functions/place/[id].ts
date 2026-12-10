import placeAliases from '../../lib/generated/place-aliases.json';
import { dsLookup, Env } from '../_shared';
import { breadcrumb, clientScript, placeBody, placeDescription, placeLd, placeTitle, renderShell, esc } from '../_place';
import { doodleSvg } from '../../lib/doodles';

/** /place/<id>/: a directory venue, rendered from the DineSafe shards. Venues that have a static page redirect to it. */
export const onRequestGet: PagesFunction<Env, 'id'> = async ({ request, env, params }) => {
  const id = String(params.id ?? '').toLowerCase();
  // a directory record that was merged into a job/review venue page: one canonical URL, /venues/<id>/
  const merged = (placeAliases as Record<string, string>)[id];
  if (merged) return Response.redirect(new URL(`/venues/${merged}/`, request.url).toString(), 301);
  const r = await dsLookup(env, request, id);
  if (!r) {
    return renderShell(env, request, {
      title: 'Page not found', description: 'We could not find that place.', path: `/place/${esc(id)}/`, robots: 'noindex,follow', ld: [],
      body: `<div class="mx-auto max-w-xl px-4 py-14 text-center sm:px-6">${doodleSvg('rat', 'mx-auto h-24 w-32 text-ink')}<h1 class="mt-4 font-display text-4xl">86'd. This place isn't in the book.</h1><p class="mt-3">Check the spelling, or <a href="/#rate">search again</a>. Not listed? Add it when you leave a ticket.</p></div>`,
    }, 404);
  }
  if (r.a) return Response.redirect(new URL(`/venues/${r.id}/`, request.url).toString(), 301);
  const path = `/place/${r.id}/`;
  return renderShell(env, request, {
    title: placeTitle(r),
    description: placeDescription(r),
    path,
    // A directory page that reaches this point has no approved review and no open job (venues that do are static and redirect
    // above), so it is never indexed. See lib/indexable.mjs.
    robots: 'noindex,follow',
    ld: [placeLd(r), breadcrumb([['Home', '/'], [r.p ? `${r.p.slice(0, 3)} places` : 'Places', r.p ? `/places/${r.p.slice(0, 3)}/` : '/places/'], [r.n, path]])],
    body: placeBody(r),
    script: clientScript(r.id),
  });
};

/** HEAD must answer like GET (same status and headers, no body). Without this Pages falls through to static assets and answers 404,
 *  which link checkers and some crawlers read as a dead page. */
export const onRequestHead: PagesFunction<Env, 'id'> = async (ctx) => {
  const res = await onRequestGet(ctx);
  return new Response(null, { status: res.status, headers: res.headers });
};
