import { bad, Env } from '../_shared';

// Applies to /api/* only (keeps static pages from invoking Functions, which saves free-tier requests).
export const onRequest: PagesFunction<Env> = async ({ request, next }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (!['GET', 'POST'].includes(request.method)) return bad('Method not allowed', 405);
  try {
    const res = await next();
    const out = new Response(res.body, res);
    out.headers.set('x-robots-tag', 'noindex, nofollow');
    out.headers.set('cache-control', 'no-store');
    return out;
  } catch {
    return bad('Something broke on our side. Try again in a minute.', 500);
  }
};
