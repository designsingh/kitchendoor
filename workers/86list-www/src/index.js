export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = '86list.ca';
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  },
};
