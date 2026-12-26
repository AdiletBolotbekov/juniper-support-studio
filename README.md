# Juniper Support Studio

A portfolio demonstration of a grounded customer service assistant for a fictional mobile auto care business. The app pairs a responsive chat interface and transparent FAQ retrieval with a server-validated quote builder. No customer correspondence, booking, billing or business transaction occurs.

## Interface

![Desktop demonstration](screenshot.png)

<details>
<summary>Mobile preview</summary>

![Mobile demonstration](screenshot-mobile.png)

</details>

## Run locally

Requirements: Python 3.10+; modern browser. Node is optional for DOM integration tests.

```sh
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload
```

Open http://127.0.0.1:8000. No API key, external model, account or paid service is needed. Swagger API docs are available at /docs. All facts and prices are synthetic.

### Try it
- Ask “What services do you offer?” and inspect the citations.
- Ask “How do I book?” or “What if it rains?”
- Select Restore, SUV and pet hair removal; the example total is $215.
- Ask for a refund or an unknown fact; the assistant recommends human review, but does not contact anyone.
- Expand the source cards to see the FAQ the assistant retrieves.

## Design

```
Browser (HTML + CSS + JavaScript)
       | JSON requests / responses
       v
FastAPI ── validation ── deterministic retrieval ── knowledge.json
       |                          |
       |                          +── optional LLM adapter (off by default)
       +── validated quote calculation
```

| Route | Purpose |
|---|---|
| GET / | Static single-page interface |
| GET /api/knowledge | Public synthetic FAQ and pricing |
| GET /api/health | Server / provider configuration status |
| POST /api/chat | Return sources and a grounded reply or escalation |
| POST /api/quote | Validate selections; calculate illustrative quote |

Retrieval tokenizes keywords and ranks matching FAQ entries. Terms such as refund and damage bypass generation and go to the fictional escalation policy. Weak retrieval results are not invented. Clients never send prices; the server calculates from a local config. Editing `knowledge.json` makes changes available on the next request. The current design is not a semantic vector search system.

## Optional model API (not needed)

Live model mode is disabled by default and is **not verified against a paid API**. If you choose to enable it, use your own API account and check current model access and cost. Set environment variables before launch:

```sh
export ENABLE_LIVE_MODEL=1
export OPENAI_API_KEY=your_key_here
export OPENAI_MODEL=gpt-4.1-mini
uvicorn app:app
```

The model must be available to your account. Never commit the key. In this mode, supported questions and retrieved synthetic FAQ entries are sent to the API; do not type personal information. Reviews/escalations and unknown questions stay deterministic. Model replies are clearly distinguished from local retrieval and may need verification. Errors fall back silently to local retrieval with its explicit output label.

## Tests

```sh
python -m unittest discover -s tests -v
node --check static/app.js
```

For a live HTTP + DOM integration check, run the server in one terminal and in another:

```sh
npm install
npm test
```

Ten automated backend tests cover retrieval, citation IDs, refusal of unsupported questions, escalation, provider fallback, pricing and validation, and the page entry point. The integration check drives the actual front-end script against the local server. A separate Chromium browser smoke test verified the real page interactions, desktop and mobile screenshots, and no horizontal overflow at 390px. To repeat, install Playwright and Chromium, run the app, then run `python tests/browser-smoke.py` (optional `CHROMIUM_PATH` for an existing browser).

## Limitations and next steps

- No real accounts, appointment scheduler, payment processing, customer data, authentication, persistent chat or deployment.
- Keyword retrieval is transparent but brittle with synonyms, spelling errors and multi-intent requests.
- A production app would require rate limiting, observability, privacy controls, adversarial tests, vetted semantic retrieval, prompt-injection safeguards, provenance verification and human escalation tooling.
- The optional LLM adapter can hallucinate and is not a substitute for production safeguards.

Built as an AI-assisted educational portfolio prototype. Review the repository, reproduce the tests and modify the code yourself before discussing it in interviews. The `INTERVIEW.md` guide can help.
