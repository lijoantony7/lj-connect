# Ask Lj on-device AI
The public portfolio does not require a cloud account or API key. The separate on-device chat route uses WebLLM 0.2.89 with two Qwen2.5 Instruct models. Model downloads are opt-in; the rest of the site remains dependency-free and denies outbound connections.

- WebLLM: https://github.com/mlc-ai/web-llm (Apache-2.0). The bundle includes the MLC web runtime, tokenizers, xgrammar and their dependencies. See LICENSE-WebLLM.txt and licenses/.
- Model weights: https://huggingface.co/mlc-ai/Qwen2.5-0.5B-Instruct-q4f16_1-MLC and https://huggingface.co/mlc-ai/Qwen2.5-1.5B-Instruct-q4f16_1-MLC.
- Model URLs are pinned to repository revisions; config, WASM and tokenizer files have verified SHA-256 integrity hashes. Model weights are downloaded from the pinned revision, not bundled or independently hashed by this site.
- The optional page uses a separate, scoped CSP to permit WebAssembly, a same-origin module worker and model artifact hosts. The document meta CSP is not a network firewall for a separately loaded worker; the fixed application only sends model download requests and uses worker messages for chat. No cloud gateway is enabled. Browser and provider metadata from model downloads is subject to their own policies.
- Model weights are cached by WebLLM's browser cache. Chat history is bounded and in-memory only. Use Stop / unload to release the worker, and Remove cached model to delete the selected model's cached files.

## Rebuild vendor bundle
From local-ai/build, run:
```
npm ci --ignore-scripts
npx esbuild entry.js --bundle --format=esm --minify --legal-comments=external --outfile=../webllm-v0289.js
```
The pinned package lock and expected SHA-256 in tests/site.test.cjs make the bundle reproducible. Review and verify new versions and licenses before upgrading. Do not commit node_modules.

Actual inference requires an HTTPS-capable WebGPU browser, storage and adequate GPU memory. Small models may be incorrect and have no live web search.
