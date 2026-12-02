# kmom06 student run 2 — questions and friction

Run date: 2026-12-02
Source: `kmom06.mdx`, `kunskap/azure_openai_api.mdx` (new "Chatta med AI via Lager API:t"), `uppgifter/chilla_lite.mdx`, `uppgifter/webbshoppen_del_6.mdx`, uncommitted working tree of `dbwebb-jsux.github.io`.
Work in `efostud/` on branch `kmom06`, stacked on `kmom05` (kmom02–05 rebuilt first, see `kmomNN-run3-questions.md`). PR: efostud/webshop#6 (not merged).
**Backend:** the endpoint is not deployed (live `POST /v2/chat/completions` with a valid key returns `404 Could not find path`). Tested against `order_api` branch `chat-completions-endpoint` running locally, with a mock Azure server (port 8999). Real Azure answers, real quota behaviour and the real content filter are untested. Videos and the book chapter were not used.

## Open questions

### Q1. A rejected message stays in the history, so the chat breaks for the rest of the session
- **Where:** `kunskap/azure_openai_api.mdx`, `sendMessage` and "Felhantering"
- **Type:** contradiction (code vs. advice)
- **What I wondered / got stuck on:** `sendMessage` pushes the user message to `this.messages` before `fetch`. On 400 (message over 4000 chars, or blocked by the filter) or 429 the message stays there. The text says "skriv om det och försök igen", but every later request includes the rejected message, so all of them get 400 again until the page is reloaded. Verified in the browser (4500 chars, then "hej": 400 again). After a 429 burst there are also several consecutive `user` messages without answers.
- **What I did about it:** Added `this.messages.pop()` in the `!response.ok` branch and in `catch`. With that, "hej" works after the rejected message.
- **Suggested fix:** Put `this.messages.pop()` in the listing in both error paths, and explain why (the history is what the next request sends).

### Q2. The input turns red after every sent message
- **Where:** exercise listing (`required`, `.input`) together with `forms.css` from kmom04
- **Type:** unclear
- **What I wondered / got stuck on:** The form is reset with `input.value = ""` and the field is `required`, so `:invalid` styling from kmom04 (red border, pink background) shows immediately after each send, as in the screenshot. The text says `.input` and `.button` come from kmom04 but not that the `:invalid` state follows.
- **What I did about it:** Left it.
- **Suggested fix:** Mention it and show `.chat-form .input:invalid` override, or style `:user-invalid`.

### Q3. "Registrera komponenten i `main.js`" — the file is `views/main.js`
- **Where:** `kunskap/azure_openai_api.mdx` after the listing
- **Type:** unclear
- **What I wondered / got stuck on:** Depends on the student's own structure; in the fork (which follows kmom03–05) it is `views/main.js`. The relative import is then `../components/chat-window.js`, and the listing's `../models/auth.js` is right only for `components/`. Not said which line to add to which file.
- **What I did about it:** Added import and `customElements.define("chat-window", ChatWindow)` in `views/main.js`.
- **Suggested fix:** Show the two lines to add.

### Q4. Where the chat should live is never said
- **Where:** `webbshoppen_del_6.mdx`, `azure_openai_api.mdx`
- **Type:** missing
- **What I wondered / got stuck on:** The requirements only say "en webbkomponent med ett lättanvänt chattgränssnitt". `<chat-window></chat-window>` "där chatten ska visas" is left open: front page only, every page, a floating button? Nothing about the cart panel or order page.
- **What I did about it:** Put it on `index.html`.
- **Suggested fix:** State the minimum (e.g. visible on the front page), or accept anywhere.

### Q5. Only two requirements, "lättanvänt" has no criteria
- **Where:** `webbshoppen_del_6.mdx`
- **Type:** unclear
- **What I wondered / got stuck on:** Nothing about system prompt, handling errors, XSS or long chats, all of which the article spends most of its text on. A student can pass with the listing copied unchanged. Also "Chilla lite" has no content (only a gif), so what is handed in for it is unclear (already known, Q7 of the first run).
- **What I did about it:** Used the listing with the two error-path fixes.
- **Suggested fix:** Add requirements for own system prompt matching the shop, error messages, and `textContent`.

### Q6. The listing is the whole solution
- **Where:** `kunskap/azure_openai_api.mdx`
- **Type:** other
- **What I wondered / got stuck on:** "komplett webbkomponent ... exempel och inte facit", but it is complete, lint-clean and runs unchanged after registering. Together with the two-line requirement, the assignment reduces to copying. Under the integrity policy this is a design choice for the teacher.
- **Suggested fix:** Remove pieces the student has to write (e.g. `errorText`, `addMessage`), or require a visible extension.

### Q7. Starter template `reflections/kmom06.md` still says "OpenAI's LLMs" in forks made earlier
- **Where:** `efostud/reflections/kmom06.md` vs `webshop/reflections/kmom06.md`
- **Type:** outdated
- **What I wondered / got stuck on:** Upstream says "en LLM"; the fork (created earlier) and the kmom06 page's reflection list was changed in the uncommitted working tree, but students who forked before have the old heading and must sync.
- **Suggested fix:** Tell students to sync the fork or reply to the question as written; the questions are identical in content.

### Q8. Live API not deployed; the exercise says nothing else works
- **Where:** `azure_openai_api.mdx`
- **Type:** tooling
- **What I wondered / got stuck on:** `POST https://lager.emilfolino.se/v2/chat/completions` returns 404 now. Not a page issue, a reminder: merge, `.env`, `add_chat_usage.sql`, `npm ci` before the course opens.

### Q9. Gaps and checks not done
- **Where:** exercise sections "Långa samtal", "Valfritt: laddningsindikator och scroll"
- **Type:** other
- **What I wondered / got stuck on:** Did not apply them; they are optional snippets using `recent`, `loading` and `scrollTop`. `loading.remove()` is only mentioned "efter fetch (lägg gärna i en finally-sats)": with the early `return` in the `!response.ok` branch, `loading` is only removed if the student uses `finally`, otherwise "Skriver..." stays on errors. Not tested, flagged by reading.
- **Suggested fix:** Show the snippet with `try/finally`.

## Cross-checks against earlier kmom
- `kmom06.mdx` now says "samma API-nyckel som tidigare", `lager_apit.mdx` says the key is committed on purpose and used for the chat: consistent.
- `auth.api_url` ends in `/v2`, the listing uses `${auth.api_url}/chat/completions`: consistent with kmom03–05.
- The 6 kmom `single-product` listings use `document.getElementById`-style lookups in places; chat uses `this.querySelector`, which is fine, but the article's argument against `getElementById` makes earlier components look wrong. Not a bug.

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Öva (chat exercise) | 6 h | about 0.5 h (copy listing, wire up, tests) |
| Uppgifter | 6 h | about 0.2 h extra, Chilla lite has nothing to do |
| Reflektion | 1 h | simulated |

## Things that worked well
- The listing runs as written after registration, lint passes, `textContent` stops XSS (tested with `<img onerror>`).
- Error codes in the text match what the API returns (401, 429, 400).
- The limits section is clear and the "inga personuppgifter" warning is appropriate.
