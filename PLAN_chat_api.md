# Plan: replace BTH's Azure OpenAI proxy with a chat endpoint in order_api

## Background

**How kmom06 uses the old API today**
- `kunskap/azure_openai_api.mdx` has the students order a personal key from BTH IT through TopDesk. Delivery takes hours.
- The student pastes the key into `models/auth.js` as `openai_api_key`.
- The `<chat-window>` component `fetch`es `https://bth-ai.azure-api.net/student/openai/deployments/gpt-4o-mini/chat/completions?api-version=2025-01-01-preview`.
  - The request is `POST` with the header `api-key: <key>` and the body `{ messages: [...] }`.
  - The response is read as `result.choices[0].message.content`.
- Other places that depend on it:
  - `kmom06.mdx`: the "Beställ API-nyckeln redan nu" caution box, the exercise link and the reflection question.
  - `uppgifter/webbshoppen_del_6.mdx`: req. 2 says the chat must use "Azure OpenAI's API enligt övningen".
  - `kmom10.mdx`: req. 3 mentions the OpenAI API in the error-handling requirement.
  - The `webshop` starter's `models/auth.js` and the kmom06 slides.
  - `TEACHER_TODO.md` lines ~53, 85–92 (key flow, URL check, live test).

**What order_api gives us**
- Every `/v2/*` route already goes through `checkAPIKey`, which reads `api_key` from the query or body and looks it up in the `apikeys` table (one key per student email).
- `v2/route/stripe.js` is the exact precedent: a server-side secret in `.env`, a thin route, and errors in the `{errors: {status, source, title, detail}}` format.
- `.env` now has `AZURE_ENDPOINT`, `AZURE_KEY`, `AZURE_API_VERSION` and `AZURE_MODEL_NAME_AND_DEPLOYMENT`. It is gitignored.

**Verdict: yes, it works and it is a better fit than before.**
- Students no longer need to order a key. They already have a Lager key, so the multi-hour wait in kmom06 disappears.
- The Azure credential stays on the server, so students can't leak it.
- The Lager key is in the student's public repo and is easy to abuse. The endpoint therefore needs real limits (see Guardrails).

## Design

### Endpoint
`POST /v2/chat/completions` in a new `v2/route/chat.js`, mounted in `v2/index.js` as `router.use("/chat", chat)`, so the path is `/v2/chat/completions`.

Student request:
```js
fetch("https://lager.emilfolino.se/v2/chat/completions", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ api_key: auth.api_key, messages: this.messages }),
})
```
The response passes through Azure's OpenAI-shaped JSON. `result.choices[0].message.content` and the whole `messages` handling in the exercise stay unchanged. Only the URL and the key handling change in `chat-window.js`.

Server side:
- Use native `fetch` (Node ≥18, the Dockerfile uses `node:lts`), so there is no new dependency.
- Call `${AZURE_ENDPOINT}openai/deployments/${AZURE_MODEL_NAME_AND_DEPLOYMENT}/chat/completions?api-version=${AZURE_API_VERSION}` with the header `api-key: AZURE_KEY`.
- **Whitelist** the forwarded fields: only `messages`. The server sets `max_tokens`, `temperature` etc. and ignores `model`, `stream`, `tools` and so on from the client.
- Allow roles `system`, `user` and `assistant` only. Students write their own system prompt, so `system` must be allowed.
- Return 400 in the existing error format on a bad shape.

### Guardrails (the important part)
1. **Input limits.** At most ~30 messages, ~4 000 characters per message and ~8 000 in total (about 2 700 tokens). `max_completion_tokens` is capped at 400.
2. **Per-key rate limit.** 8 requests per minute, so a burst while testing is fine but a loop isn't. Start with an in-memory map, which is fine for a single process.
3. **Per-key daily cap.** 50 requests and 60k tokens per day, whichever comes first. The token cap is what bounds cost, since long conversations resend their whole history. Persist this in a new sqlite table `chat_usage(api_key, day, requests, tokens)` with a migration file in `v2/db/`, like the existing `add_*` files. Update it from Azure's `usage` field in the response.
4. **Global daily cap and kill switch.** An env var `CHAT_ENABLED=false` returns 503, and `CHAT_GLOBAL_TOKENS_PER_DAY` (start at 3M, sized for 109 students) limits total spend. The per-key limits are env vars too (`CHAT_PER_MINUTE`, `CHAT_PER_DAY`, `CHAT_TOKENS_PER_DAY`), so they can be raised on the server without a deploy. This is the protection if a key leaks or a bot finds the endpoint.
5. **Timeout** of ~20 s (`AbortSignal.timeout`), mapped to 504.
6. **Privacy.** Don't log message content, only counts and tokens. Morgan already logs the URL. Mention in the docs that conversations go to Azure.
7. **Errors.** Azure 429 → our 429 (the existing student error text for 429 still fits). Azure 5xx or a network error → 502 with a clear `detail`. Never forward Azure's raw error body, since it may contain the endpoint.
8. **Optional.** Prepend a short server-side system message ("answer in the language of the user, stay on topic for a webshop customer service") so that it's less of a free general-purpose LLM. Decide after seeing the abuse risk.

Non-goals: streaming (the exercise doesn't use it), tool calls, and storing conversations.

### Implementation steps (order_api)
1. **Smoke test the credentials first** with one `curl` against Azure, using the `.env` values, to confirm they work and to see the real response and error shapes. Note `AZURE_MODEL_NAME_AND_DEPLOYMENT="gpt-6-luna"`. Confirm that this really is the deployment name. It doesn't look like a standard deployment name.
2. Add `v2/route/chat.js` and mount it. Put the validation and limit logic in `v2/models/chat.js`, following the existing route/model split.
3. Add the migration `v2/db/add_chat_usage.sql` and wire it into `reset_db.bash` / `reset_test_db.bash` as the other migrations are.
4. Add tests in `v2/test/chat.js` (mocha/chai-http). **Stub the global `fetch` for the Azure call** so CI never makes live calls or spends tokens. Cover:
   - no or invalid api_key → 401
   - bad body → 400
   - too long input → 400
   - rate limit → 429
   - a successful passthrough
   - an Azure error → 502
   - `CHAT_ENABLED=false` → 503
5. Document the endpoint in `v2/documentation.html` (the same place that documents the Stripe endpoints).
6. Add a `.env.example` with the variable names and the new `CHAT_*` variables, and a short `CLAUDE.md` for order_api, which doesn't have one.
7. Deploy to lager.emilfolino.se: update `.env` on the server, restart, run the migration and test with the teacher's own key.

### Course material changes (after the API is live)
- `kunskap/azure_openai_api.mdx`:
  - Remove the TopDesk ordering, the video and the `openai_api_key` section. Keep the component, but change the URL and the headers/body as above.
  - Keep the slug, or rename it (e.g. `chatt_api`) and add a redirect. Keeping it is cheaper.
  - Keep the 401/429 section and add 503 (chat temporarily disabled) and the daily limit.
  - Revise the "Nyckeln är personlig" caution box. The key is now just the Lager key.
  - Remove the sentence about BTH's digitaliseringsråd.
- `kmom06.mdx`: remove the "Beställ API-nyckeln redan nu" caution, change "Azure OpenAI API" in the title/exercise text to something neutral, and check the reflection question wording.
- `uppgifter/webbshoppen_del_6.mdx` req. 2 and `kmom10.mdx` req. 3: say "chatt-API:t i Lager API:t".
- `webshop` starter: no `openai_api_key` field needed. Check `models/auth.js`.
- Slides kmom06 and the genomgång video (`1eHu5FMf1io`) mention Azure and the key. The video will need a note or a re-record.
- Add a short disclaimer to the exercise article: conversations are sent to Azure OpenAI (EU Data Zone), we don't store them, and students shouldn't type personal data into the chat.
- `fusk_och_disciplin.mdx`: check for mentions of the OpenAI key.
- `TEACHER_TODO.md`: close the key-flow, URL and live-test items. Add one for the daily caps and for the deployment.

## Findings since the first draft

**Smoke test (2026-11-30)**: the credentials work and `gpt-6-luna` resolves to `gpt-6-luna-2026-09-22`.
- The model rejects `max_tokens`. The server must send `max_completion_tokens`.
- Reasoning tokens were 0 on a trivial prompt. Test a harder prompt before fixing the cap, since reasoning tokens count against `max_completion_tokens` and a low cap could return empty content with `finish_reason: "length"`.
- Azure adds `content_filter_results`, `routing` and `latency_checkpoint`. Strip these and pass through only `choices[].message`, `finish_reason` and `usage`.
- Latency is about 0.9 s.
- A content-filtered prompt probably gives a 400 with a `content_filter` code. Map it to a friendly error.

**Why IT shut the old API down**: "Pågående sårbarhet kring tjänsten". Details are unconfirmed, but the teacher's reading is that it was about how the keys were managed (personal keys issued to students and kept in public repos), not a hole in the model service itself. Our design keeps the Azure key server-side only, so that is largely avoided. What remains:
- The Lager key is public in student repos, so the per-key and global caps stay in the plan.
- Check that `.env` is excluded from the Docker image. The `Dockerfile` does `COPY . .`, so add a `.dockerignore` listing `.env` if one doesn't exist.
- Rotating the Azure key means changing one line in the server's `.env`, with no student code changes.

**Prices** (the headline column, assuming USD per 1M tokens):

| Tier | Input | Output |
|---|---|---|
| Luna short context, Global | $0.10 | $0.50 |
| Luna short context, Data Zone | $0.12 | $0.60 |
| Luna long context, Global | $0.20 | $0.75 |

Staying under the long-context threshold with the input cap keeps us on the short-context rows.

Worst-case cost per request at our caps is about 4 000 input tokens plus 400 output tokens, so 4 000 × $0.10/1M + 400 × $0.50/1M ≈ $0.0006.
- **Hard ceiling** (109 students × 60k tokens/day ≈ 6.5M tokens, Data Zone prices): about **$1.30–4/day** depending on the input/output mix. A realistic day (about 1.6M tokens) is under $1.
- **Realistic**: 30 active students × 30 requests × about $0.0003 ≈ **$0.30/day**, so a few dollars for the whole kmom.
- **Global token budget**: 3M tokens/day is the kill-switch value. 1M would be used up by about 17 students at their per-key cap and switch the chat off for everyone.

**Decision**: use Data Zone, which costs 20% more and keeps conversations inside the EU. The data isn't sensitive, but the course material gets a short disclaimer (see the course-material list).

## Open questions for you
1. **Is it OK to spend this resource on students?** The resource name is `llm-feedback`, which suggests it was set up for something else. IT's reason for the shutdown was an ongoing vulnerability (details above). Ask what it was before we expose a similar service.
2. **Budget.** Settled: Data Zone, 109 students, hard ceiling about $1.30–4/day, realistic under $1/day.
3. **Is the old assignment text "Azure OpenAI's API" something students must still use?** Req. 2 in del 6 is graded. The simplest change is to say "Lager API:ts chatt-endpoint".
4. **Is it acceptable that the Lager key doubles as the chat credential?** It's simple, but a leaked key means the cap for that student is spent. Alternative: a separate per-student chat key. That costs more and brings back the ordering step, so I don't recommend it.
5. **Timing.** The next run starts Nov 2026 and kmom06 is a few weeks in. Is there a deadline for when this must be live?

## Risks
- A model deployment can be deleted or rate-limited by IT as the old one was. The route is the single place to swap provider later (the student code doesn't change).
- The in-memory per-minute limit resets on restart and doesn't work across multiple processes. That's fine for one container; use the sqlite table if it ever scales out.
- The Lager key is public in student repos, so rate and daily caps are the only protection. Don't ship without them.
