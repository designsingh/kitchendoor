import { Env } from '../_shared';
import { areaBody, breadcrumb, esc, renderShell } from '../_place';

/** /places/M6G/: every directory place in a postal area (real internal links for crawlers). */
export const onRequestGet: PagesFunction<Env, 'fsa'> = async ({ request, env, params }) => {
  const fsa = String(params.fsa ?? '').toUpperCase();
  const res = /^[A-Z]\d[A-Z]$/.test(fsa) ? await env.ASSETS.fetch(new URL(`/data/ds/a/${fsa}.json`, request.url)) : null;
  if (!res || !res.ok) {
    return renderShell(env, request, {
      title: 'Page not found', description: 'We could not find that postal area.', path: `/places/${esc(fsa)}/`, robots: 'noindex,follow', ld: [],
      body: `<div class="mx-auto max-w-xl px-4 py-14 text-center"><h1 class="font-display text-4xl">86'd. No such page.</h1><p class="mt-3"><a href="/places/">See every postal area</a>.</p></div>`,
    }, 404);
  }
  const list = (await res.json()) as [string, string, string, number, number][];
  const path = `/places/${fsa}/`;
  return renderShell(env, request, {
    title: `Restaurants, cafés & bars in ${fsa}, Toronto: reviews and inspections`,
    description: `${list.length} restaurants, cafés, bars and bakeries in Toronto postal area ${fsa}. Staff tickets, pay and City of Toronto DineSafe inspections for each.`,
    path,
    // indexable only when this area lists at least one venue with an approved review or an open job (flag 2, see build-directory.mjs)
    robots: list.some((e) => e[4] === 2) ? 'index,follow' : 'noindex,follow',
    ld: [breadcrumb([['Home', '/'], ['Places', '/places/'], [fsa, path]])],
    body: areaBody(fsa, list),
  });
};

/** HEAD must answer like GET (same status and headers, no body). Without this Pages falls through to static assets and answers 404,
 *  which link checkers and some crawlers read as a dead page. */
export const onRequestHead: PagesFunction<Env, 'fsa'> = async (ctx) => {
  const res = await onRequestGet(ctx);
  return new Response(null, { status: res.status, headers: res.headers });
};
