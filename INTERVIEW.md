# Interview preparation

## Accurate summary
"I used AI assistance to create a prototype of a small business support assistant. It uses FastAPI and browser-side JavaScript. Its default mode is deterministic keyword retrieval, which provides FAQ citations and routes unknown or sensitive questions to a simulated review path. It has a server-side quote calculator and an optional model API adapter. I'm working through the architecture and tests myself."

Only say you designed, implemented, or tested features that you personally did.

## Key concepts to practice
1. **Client/server contract:** inspect a chat request in DevTools. Explain JSON and a 422 response.
2. **Grounding:** What happens when no FAQ keyword matches? Find that branch in `answer`.
3. **Validation:** Why does the server choose prices rather than trusting a client total? Try an invalid package.
4. **Configuration:** Add a fictional FAQ entry and test its retrieval.
5. **Security:** Never publish credentials or personal data. Explain why live-provider mode is off by default.
6. **Tradeoffs:** Keyword retrieval is easy to debug but not as robust as semantic ranking. Explain how you could evaluate both using a labeled sample.
7. **Tests:** Predict the Restore + SUV + pet hair result before running the test suite.

## Small exercises for Adilet
- Add a new add-on in the JSON and render its checkbox dynamically.
- Write a test for an unknown add-on.
- Improve keyword matching to cover alternate phrasing.
- Add loading/error UI for quote requests, then test it.
- Replace the implementation with a React component in a new branch. Describe how state and rendering change.

## What not to claim
This is not a deployed business app, verified customer-impact case study, autonomous receptionist, or production RAG system. No real messages or appointments have been created, and live model API behavior has not been tested with real credentials.
