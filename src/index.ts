export interface Env {
  PROXY_SECRET: string;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (!env.PROXY_SECRET) {
      return Response.json(
        { ok: false, description: "PROXY_SECRET is not configured" },
        { status: 500 },
      );
    }

    const providedSecret = request.headers.get("X-Proxy-Secret") ?? "";
    if (!timingSafeEqual(providedSecret, env.PROXY_SECRET)) {
      return Response.json(
        { ok: false, description: "Unauthorized" },
        { status: 401 },
      );
    }

    const incomingUrl = new URL(request.url);
    if (
      !/^\/(?:file\/)?bot[0-9]+:[A-Za-z0-9_-]+\//.test(incomingUrl.pathname)
    ) {
      return Response.json(
        { ok: false, description: "Invalid Telegram Bot API path" },
        { status: 404 },
      );
    }

    const upstreamUrl = new URL(
      incomingUrl.pathname + incomingUrl.search,
      "https://api.telegram.org",
    );

    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.delete("x-proxy-secret");

    return fetch(upstreamUrl.toString(), {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : request.body,
    });
  },
};
