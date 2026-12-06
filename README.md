# tg-bot-proxy

Minimal Cloudflare Worker proxy for the Telegram Bot API (`https://api.telegram.org`), gated by `X-Proxy-Secret`.

## Deploy

```bash
pnpm install
npx wrangler login
openssl rand -hex 24 | npx wrangler secret put PROXY_SECRET
npx wrangler deploy
```

## Usage

Send requests to `https://<worker-subdomain>.workers.dev/bot<BOT_TOKEN>/<METHOD>` with header:

```text
X-Proxy-Secret: <PROXY_SECRET>
```
