/** Send www.86list.ca to the apex with a 301. Pages has no host-aware _redirects, and the
 *  API token cannot write Cloudflare redirect rules. */
export const onRequest: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const host = (context.request.headers.get('host') || url.hostname).split(':')[0].toLowerCase();
  if (host === 'www.86list.ca') {
    url.hostname = '86list.ca';
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
};
