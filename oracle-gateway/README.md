# Ask Lj on Oracle Cloud

This lightweight Python gateway is designed for an existing VM, not a new paid instance. It uses OpenRouter's fixed free-model router. The portfolio stays on GitHub Pages. The deployed gateway uses HTTPS with a short-lived Let’s Encrypt IP certificate and an automatic renewal timer. API keys remain on the server. The procedure below documents setup and safe reconfiguration.

## Before deployment

- Confirm existing VM plan/resource costs, OS, available RAM/disk, public IP, and current listeners/reverse proxy. Do not modify unrelated workloads.
- Create a dedicated OpenRouter key on the free account; do not fund/upgrade the account or enable paid fallback. Keep the key out of the browser, repository, chat and shell history.
- A browser served over HTTPS cannot call an insecure HTTP backend. Use an existing valid HTTPS hostname and reverse proxy if available. Otherwise obtain an HTTPS certificate for the public IP: Let's Encrypt supports short-lived IP certificates through Certbot 5.4+. Verify automatic renewal and reload. Do not open port 8765 to the internet or put a self-signed certificate into production. Public HTTPS access on 443 and any required ACME challenge port must be explicitly approved and compatible with existing listeners and OCI/VM firewalls.

## Deploy on an existing Linux systemd VM

Run the local tests first: `cd oracle-gateway && python3 -m unittest -v test_server`. Review all files before installing. Commands below assume a VM where the paths and loopback port 8765 are unused.

1. Copy `server.py`, `knowledge.json` and `ask-lj.service` from this directory to the VM. Create root-owned `/opt/ask-lj` and install the Python and JSON files there with read-only application permissions. Copy the service to `/etc/systemd/system/ask-lj.service`. Do not overwrite an existing service without reviewing it.
2. Create a root-only environment file using `sudo install -m 600 /dev/null /etc/ask-lj.env` **only if it does not exist**. Edit with `sudoedit /etc/ask-lj.env`; set:
   - `ASK_LJ_ENABLED=false`
   - `OPENROUTER_API_KEY=<dedicated free API key>`
   - `ASK_LJ_QUOTA_SECRET=<random 32+ character value>` (generate with `openssl rand -hex 32`).
3. `sudo systemctl daemon-reload`, then `sudo systemctl enable --now ask-lj`. Verify `curl -fsS http://127.0.0.1:8765/health` shows disabled. This listener must remain loopback only.
4. Add the provided Nginx location to a reviewed existing valid HTTPS virtual host, or configure an equivalent existing reverse proxy. The proxy must overwrite `X-Real-IP` with its trusted peer address, cap request size, disable chat access logs and forward only the required path. Check configuration and reload, not restart unrelated services. Configure connection/rate controls at the proxy; CORS is not authentication and Origin can be spoofed. Consider a bot challenge before advertising public AI widely.
5. Verify HTTPS certificate and endpoint, CORS allowed/rejected origins, request limits and that the free OpenRouter key is usable. Only then set `ASK_LJ_ENABLED=true`, restart the gateway and test actual inference. Do not send personal or private data.
6. Set `ASK_ENDPOINT` in app.js to the verified exact HTTPS /ask-lj/chat URL. Replace each portfolio page's `connect-src 'none'` with that exact HTTPS origin; update the CSP tests and documentation and redeploy. Visitor consent is required before sending cloud questions.

## Controls and limitations

- The backend binds to loopback, admits only exact CORS origin, JSON and allowlisted modes/roles/topic IDs; no client-selected model or tools.
- Fixed free provider route, no paid fallback, 550 output tokens, bounded request/response, 30 attempted calls/day globally, 5/client/day and 2/client/minute (UTC); two simultaneous inference calls. SQLite persists quotas across restarts. Daily pseudonymous HMAC client keys are stored, not chat prompts or raw IP addresses. Platform logs and provider privacy policies are separate.
- OpenRouter receives the bounded question, recent general conversation and relevant curated public reference notes after consent. No private repository, personal account or VM data enters the model context. Provider data-collection deny is requested; if no compatible provider is available, requests fail closed. Models may be inaccurate, rate-limited or unavailable.
- API keys remain server-side. GitHub Pages allows just the exact configured HTTPS gateway origin and local fallback without consent. The old WebLLM download route is retired.
- Free provider limits may change. Do not upgrade or incur charges without explicit approval.

Official documentation: https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm · https://openrouter.ai/collections/free-models · https://letsencrypt.org/2026/03/11/shorter-certs-certbot
