# Ask Lj external AI gateway

Prepared, not deployed. Keep Cloudflare on Workers Free, without paid AI routing or automatic top-ups. The frontend remains local-only until deployment is verified.

1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up and verify the email address. Enable Workers using the Free plan.
2. From this folder, sign in using `npx wrangler login` and deploy the disabled worker with `npx wrangler deploy`.
3. Set a random high-entropy secret using `npx wrangler secret put QUOTA_SECRET`. Never publish secrets in GitHub or the frontend.
4. Test with a dedicated deployment. Change ENABLED to true only after checking the account is on the Free plan and the chosen Qwen model remains eligible; deploy again. Check the exact workers.dev URL and test CORS, quota, invalid inputs and real inference.
5. Optional: create a free OpenRouter account and a dedicated API key with paid usage disabled or a zero spending limit where supported, then store it via `npx wrangler secret put OPENROUTER_API_KEY`. Only after confirming the free-only configuration and provider privacy terms set OPENROUTER_ENABLED=true. The free router is the only allowed secondary model.
6. With backend healthy, set ASK_ENDPOINT in app.js to the exact HTTPS Worker URL ending /chat. Replace connect-src 'none' in each HTML page with connect-src followed by the exact Worker origin (no wildcard), adjust tests and Security metadata, retest and deploy.

Gateway controls: exact browser origin and route, POST JSON only, bounded payload, allowlisted roles and modes, fixed provider/model, no tools, max 400 completion tokens, 30 global and 5 per-client requests per UTC day. The HMAC-derived daily client identifiers and counts are stored by the quota object; no chat messages are stored there. Raw IPs are not persisted by the application; platform/provider logging and policies may differ. CORS is not authentication or bot protection: automated clients can spoof Origin and rotate IPs. Before broadly enabling public inference, evaluate bot challenges/abuse protection and monitor quotas. Do not enable a paid Workers plan or billing without explicit approval. If limits are exceeded, the assistant falls back to local knowledge.

Cloudflare model: https://developers.cloudflare.com/workers-ai/models/qwen3.8-27b/
Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
OpenRouter free routing: https://openrouter.ai/docs/cookbook/get-started/free-models-router-playground
