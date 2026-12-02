# kmom06 student run 4 — final check before release (live API, published pages)

Run date: 2026-12-02
Source: the published pages on dbwebb-jsux.github.io (deploy of `79e48ae` succeeded) and the deployed Lager API (PR #48: 600 tokens, `reasoning_effort: none`).
Fork branch `kmom06` recreated from `kmom05` and force-pushed (efostud/webshop#6, not merged). Component built from the page listing, with an own system prompt, `chat.css` using the colour variables from `variables.css`, registered in `views/main.js`, chat placed on `index.html`. Book chapter and videos skipped, reflection simulated (same text as run 2, marked as simulated).

## Verified
- Page texts match the earlier fixes: 4 h reading time, Chilla lite note, three new del 6 requirements, no key-ordering box, no update notice, no demo video.
- Long answer through the API: `finish_reason: length`, 600 tokens, 2084 characters of text (no longer empty).
- Browser, live API: normal two-turn chat; `<b>` and `<img onerror>` input shown as text (0 HTML children in the chat, no page errors); the 429 text shows when the per-minute limit is hit; a rejected message no longer breaks later messages (run 2 test).
- Light and dark mode: with the variables the chat follows the theme selector, text is readable in both.
- Lint (eslint, stylelint, htmlhint) passes.

## Open questions

### Q1. The scroll snippet is "Valfritt" but the chat needs it
- **Where:** `kunskap/azure_openai_api.mdx`, "Valfritt: laddningsindikator och scroll"
- **Type:** missing
- **What I wondered / got stuck on:** With a 20rem box (`overflow-y: auto`) the newest reply ends up below the visible part, see the screenshot: the last bot message is cut off at the bottom and the student has to scroll the box by hand after every answer.
- **What I did about it:** Left as in the page.
- **Suggested fix:** Move the `scrollTop` line into the main listing (last line of `addMessage`) and keep only the loading indicator as optional.

### Q2. A long answer takes about 10 seconds and the UI gives no sign, and a second message can be sent meanwhile
- **Where:** the listing's `sendMessage` (no loading state), "Valfritt: laddningsindikator"
- **Type:** unclear
- **What I wondered / got stuck on:** A 600-token answer takes about 10 s (measured with curl: 10.4 s and 9.4 s, short ones about 1 s). With a 4 s wait in my test, the next message was sent while the first request was running: the history got two user messages in a row and the answers did not match the questions. A student testing "skriv en lång lista" will think it hangs and press Enter again.
- **What I did about it:** Left as in the page.
- **Suggested fix:** Make the loading indicator part of the listing and disable the input/button while waiting. Mention that long answers take time.

### Q3. The example CSS uses fixed colours, the requirement says "samma färger som resten av sidan"
- **Where:** `azure_openai_api.mdx` "Exempel på CSS" vs `webbshoppen_del_6.mdx` requirement 4
- **Type:** contradiction
- **What I wondered / got stuck on:** The example (`#0b9ea5`, `#ccc`, `#eee`, `#fff`) does not follow the variables from kmom02 and breaks in dark mode (white box on a dark page). The requirement now asks for the shop's own design.
- **What I did about it:** Replaced the colours with `var(--purple)`, `var(--light-purple)`, `var(--navy)` and `var(--background-color)` from my `variables.css`.
- **Suggested fix:** Use `var(--...)` in the example with a note that the names come from `variables.css`, or say that the example colours must be replaced.

### Q4. The per-minute limit is reached easily when testing
- **Where:** "Gränser och personuppgifter" (8 calls per minute)
- **Type:** other
- **What I wondered / got stuck on:** My three test sends plus a few curl calls were enough to get the 429 text. For a student who tries the chat quickly while building it this will happen; the error text handles it well. Just note it in the text, e.g. "du får snabbt 429 när du testar, vänta en minut".

### Q5. With an own system prompt the long-answer case does not occur
- **Where:** `webbshoppen_del_6.mdx` requirement 3 and the "Långa samtal" paragraph
- **Type:** other
- **What I wondered / got stuck on:** My prompt says "max tre meningar", so the answers are about 200 characters and never hit 600 tokens. The `finish_reason` / truncation paragraph is only relevant for prompts that allow long answers. Not a problem, just information for the page.

## Not tested
- Quotas beyond the per-minute limit, the content filter `400` on real input, `502/503/504`.
- The Stripe/order flow (not changed in kmom06).
- `chat_usage` rows: checked by the server script (today's keys are mine).

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Läsa & titta | 4 h | skipped |
| Öva | 6 h | about 0.3 h (listing, registration, CSS) |
| Uppgifter | 6 h | about 0.7 h (system prompt, design integration, testing) |
| Reflektion | 1 h | simulated |

## Things that worked well
- The corrected listing runs unchanged. Registration lines, the `chat.css` link and the `#exempel-på-css` reference are clear.
- The three new del 6 requirements are checkable and each could be verified in the browser.
- Error messages for 400/429 are readable and the history stays clean after errors.
