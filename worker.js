export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Health check endpoint so you can verify the worker is live
    if (url.pathname === "/api/health") {
      return new Response(
        JSON.stringify({ ok: true, app: "liusalworld", status: "live" }),
        { headers: { "content-type": "application/json" } }
      );
    }

    // Serve static assets (index.html, fitcheck.html, etc.)
    if (env.ASSETS) {
      // If visiting root "/" and no index.html exists, try loading fitcheck.html directly
      if (url.pathname === "/") {
        const rootResponse = await env.ASSETS.fetch(request);
        if (rootResponse.status !== 404) {
          return rootResponse;
        }
        const fitcheckUrl = new URL("/fitcheck.html", url.origin);
        return env.ASSETS.fetch(new Request(fitcheckUrl, request));
      }

      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) {
        return assetResponse;
      }

      // Clean URL support (e.g., /fitcheck -> /fitcheck.html)
      if (!url.pathname.includes(".")) {
        const htmlUrl = new URL(url.pathname + ".html", url.origin);
        const htmlResponse = await env.ASSETS.fetch(new Request(htmlUrl, request));
        if (htmlResponse.status !== 404) {
          return htmlResponse;
        }
      }

      return assetResponse;
    }

    return new Response("Static assets binding (env.ASSETS) is not configured.", {
      status: 500,
      headers: { "content-type": "text/plain" },
    });
  },
};
