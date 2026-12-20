# LjConnect

Privacy-first, multi-page developer portfolio. Static HTML, CSS and JavaScript, with no framework or backend dependency.

- Home, projects, individual project details, career, ideas and contact pages
- Responsive shared navigation and project filters
- Ask Lj: contextual public-knowledge retrieval with five chat modes; optional on-device WebLLM chat without an account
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
The assistant retrieves 84 public knowledge entries from engineering concepts, roadmap phases and project summaries. It displays source links, retains only an in-page conversation, and offers clear history, expand and copy controls. General AI is available on the [on-device AI page](local-ai/index.html) on compatible devices after optional model download. Two pinned Qwen models run in WebLLM without a cloud account or API key. The previous cloud gateway remains disabled.
