// thecodeconsortium.com, without the www, sends people to the same page on www.thecodeconsortium.com.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'www.thecodeconsortium.com';
    return Response.redirect(url.href, 301);
  },
};
