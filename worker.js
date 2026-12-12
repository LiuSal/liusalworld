export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/health") {
      return new Response(JSON.stringify({ ok: true, app: "$LiuSal World FitCheck Studio", version: "2.1" }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (env.ASSETS) {
      let assetPath = path;
      if (assetPath === "/" || assetPath === "/fitcheck") {
        assetPath = "/fitcheck.html";
      }
      const assetUrl = new URL(assetPath, url.origin);
      const res = await env.ASSETS.fetch(new Request(assetUrl, request));
      if (res.status !== 404) {
        return res;
      }
      const fallbackUrl = new URL("/fitcheck.html", url.origin);
      return env.ASSETS.fetch(new Request(fallbackUrl, request));
    }

    return new Response("Static ASSETS binding not configured.", { status: 500 });
  }
};
