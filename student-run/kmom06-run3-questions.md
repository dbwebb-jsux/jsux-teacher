# kmom06 student run 3 — questions and friction (live API)

Run date: 2026-12-02
Same fork branch `kmom06` (PR efostud/webshop#6, not merged) as run 2. This pass tests against the deployed `https://lager.emilfolino.se/v2/chat/completions` with a real key. Page text was unchanged since run 2, so Q1–Q9 of `kmom06-run2-questions.md` still stand (the page fixes were not applied yet).

## Verified live
- Valid key, system + user message: `200`, Swedish answer in `choices[0].message.content`, `usage` present.
- In the browser (committed component, unchanged `auth.js`): two-turn chat works, history is sent, answers render as text.
- Errors: empty/missing `messages` → `400` JSON `errors`, missing/invalid key → `401`. Both match the page.
- Safety: a "bomb" prompt gets a polite refusal with `200`, not a 400 from the filter. The "blocked by filter → 400" case on the page was not triggered.

## Open questions

### Q1. A longer answer comes back EMPTY with `finish_reason: "length"`
- **Where:** `kunskap/azure_openai_api.mdx` ("Långa samtal": "Svaret kan också kapas om modellen vill skriva mer än 400 tokens"); `order_api` `MAX_COMPLETION_TOKENS = 400`
- **Type:** contradiction / backend
- **What I wondered / got stuck on:** Prompt "Skriv en detaljerad lista med 30 pop-album och beskriv varje album i tre meningar" returns `finish_reason: "length"`, `completion_tokens: 400` and `content: ""`. The model spends the whole budget on hidden reasoning, so there is no truncated text, just nothing. The page says the answer is cut, which a student would read as partial text. Even a short reply used 158 completion tokens (21–37 prompt), so only about 250 tokens are left for visible text in general. With the listing, an empty `<p class="bot-message">` appears and `""` goes into the history.
- **What I did about it:** Reproduced with curl. In the browser a medium-length prompt answered fine, so the empty bubble itself was not captured on screen.
- **Suggested fix:** Raise `MAX_COMPLETION_TOKENS` (or lower reasoning effort in the Azure call), and add to the listing: if `answer` is empty show "Svaret blev för långt, ställ en kortare fråga" and don't push it to `messages`. Update the page text to say the content can be empty.

### Q2. The bot does not know the shop's albums
- **Where:** exercise system prompt ("hjälp kunder med frågor om album ...")
- **Type:** unclear
- **What I wondered / got stuck on:** The bot answers "jag har tyvärr ingen aktuell lagerlista", as the demo bot did in the first run (Q5/Q10). The system prompt promises help with albums, but nothing tells the student how to give the model the product list (e.g. include `fetchAll` data in the system prompt), and del 6 does not require it.
- **Suggested fix:** Decide whether that is an optional extension, then say so, or show how.

## Not tested
- Quotas: 8/min, 50/day, token caps, global cap (the 429 text was tested against the local copy in run 2).
- The content filter `400`.
- `502/504/503` on real Azure failures.
- `chat_usage` rows (no server access).
