# LjConnect

Privacy-first, multi-page developer portfolio. Static HTML, CSS and JavaScript, with no framework dependency; a separate optional cloud AI gateway.

- Home, projects, individual project details, career, ideas and contact pages
- Responsive shared navigation and project filters
- Ask Lj: automatic public-knowledge and cloud AI routing in a single conversation, without visitor model downloads
- Seven engineering case studies with conceptual architecture views, trade-offs and proposed verification checks
- Nine browser-based demonstrations with synthetic data (`lab.html`)
- No private source code, project data, or claimed benchmark results included

## Run locally

Serve the repository root using any static HTTP server. For example, run `python -m http.server 8000` in the repository directory and open `http://localhost:8000`.

## Deploy

GitHub Pages can serve the root of the main branch. All navigation and assets use relative links. No API keys or build environment are required.

## Security

See [SECURITY.md](SECURITY.md) for the security model, reporting guidance and hosting limitations.

## Explore
- [Build](https://lijoantony7.github.io/lj-connect/projects.html) — experiments and case studies.
- [Engineer](https://lijoantony7.github.io/lj-connect/engineering.html) — trade-offs and architectural reasoning.
- [Experiment](https://lijoantony7.github.io/lj-connect/lab.html) — interactive demos and executable checks.
- [Learn](https://lijoantony7.github.io/lj-connect/learn.html) — learning roadmap and technical notes.

## Verification
Run `node --test tests/site.test.cjs` from the repository root with Node.js 20+. Tests check local navigation, baseline security rules, FAQ privacy and demonstration logic. They do not assess private projects or guarantee security.

## Knowledge hub
The engineering reference includes 24 concept explanations and knowledge checks, a searchable glossary, project resources and eight roadmaps with 53 phases. Roadmap completion is stored locally on the device. Labs include illustrative gradient descent, least-squares regression, sorting, index lookup and round-robin distribution in addition to the earlier simulations. These are educational examples, not private project source or production benchmarks.

## Ask Lj
The assistant retrieves 84 public knowledge entries from engineering concepts, roadmap phases and project summaries. It displays source links, retains only an in-page conversation, and offers clear history, expand and copy controls. The browser model download has been retired. [The Oracle Cloud gateway](oracle-gateway/README.md) connects to the free OpenRouter router over HTTPS with a visible third-party processing notice before sending, consent through submitting a question, and strict shared quotas. Portfolio knowledge works without a model download, account or remote API. Cloud AI may be unavailable or inaccurate.
