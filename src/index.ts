export interface Env {
  ASSETS: R2Bucket;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Serve index.html for the root URL
    if (url.pathname === '/') {
      const object = await env.ASSETS.get('index.html');

      if (!object) {
        return new Response('index.html not found', {
          status: 404,
        });
      }

      return new Response(object.body, {
        headers: {
          'Content-Type': 'text/html; charset=UTF-8',
          'Cache-Control': 'no-cache',
        },
      });
    }

    // Serve all other paths directly from R2
    const key = url.pathname.replace(/^\/+/, '');
    const object = await env.ASSETS.get(key);

    if (!object) {
      return new Response('Object not found', {
        status: 404,
      });
    }

    const headers = new Headers();

    object.writeHttpMetadata(headers);
    headers.set('ETag', object.httpEtag);

    return new Response(object.body, {
      headers,
    });
  },
};
