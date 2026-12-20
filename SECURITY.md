# Security
LjConnect is a static portfolio with no server-side accounts, database, payments, API integration or third-party JavaScript dependencies.

## Protections
- HTTPS-only hosting through GitHub Pages.
- An early Content Security Policy in each HTML page: deny by default, allow only same-origin scripts, styles and images, block inline code, outbound fetch connections, form submissions, embedded content and base URL changes.
- No-referrer policy and noreferrer links to GitHub.
- Ask Lj accepts bounded text, renders with textContent, uses known catalogue and curated resource links, and keeps a limited in-memory conversation. The deployed default has no AI endpoint and does not send queries to a server.
- The engineering lab uses synthetic data. Its permission and routing simulations are educational, not actual access controls. Bookmark storage contains only predefined demo identifiers.
- No sensitive information or credentials should be added to the repository or the site.

## Hosting boundary
GitHub controls HTTP/TLS and network-level safeguards. The meta CSP cannot enforce frame-ancestors or custom response headers such as X-Frame-Options. Do not assume full clickjacking prevention, DDoS immunity or absolute security. Use a hosting platform with configurable response headers if those protections become required.

## Reporting a vulnerability
Use the professional contact link on the site to send a private description of the issue. Do not post sensitive information in public issues, and do not perform disruptive testing.

## Maintenance
Review changes before publishing. Keep the site dependency-free where possible; recheck CSP compatibility whenever adding scripts, embeds, forms or remote resources. Protect the GitHub account with multi-factor authentication or a passkey and keep recovery codes secure. Never store secrets or personal data in public Git history.

The portfolio search uses a fixed public catalogue and safe DOM text rendering; it makes no network requests. The demo verification and CI checks validate specific properties of the public website only; they are not a penetration test.

Roadmap progress stores only allowlisted phase IDs in browser localStorage. It does not use an account, synchronize or transmit information. Learning links go to third-party sites only when a visitor opens them and use noreferrer/noopener. Labs use bounded synthetic inputs; the new checks are not penetration tests.

An optional external AI gateway is prepared in ai-gateway/ but is disabled and not deployed. Activation requires a verified free-plan account, exact endpoint CSP allowlist, secret storage, quota and abuse review, and explicit visitor consent. The gateway accepts only bounded general-chat input and fixed model routes; its quota records daily pseudonymous counters, not chat transcripts. Origin checking is not authentication or complete bot protection. External providers have their own data policies.

The optional local-ai page is intentionally isolated from the portfolio pages. It permits self-hosted WebLLM JavaScript, WebAssembly, a same-origin worker and model downloads from listed artifact hosts. Models and WASM URLs are pinned, and the config/wasm/tokenizer hashes are verified. Model downloads may expose ordinary network metadata; prompts and responses are processed in the worker and are not intentionally transmitted to a server. The worker network boundary is not enforced by the parent meta CSP. See local-ai/README.md for limitations and reproducible build instructions.
