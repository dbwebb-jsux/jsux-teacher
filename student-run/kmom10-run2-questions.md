# kmom10 student run 2 — questions and friction

Run date: 2026-12-02
Source: `kmom10.mdx` (after the chat/stock/responsive text updates), `kunskap/responsiva-bilder.mdx`. Branch `kmom10` from `kmom06` in `efostud`, PR https://github.com/efostud/webshop/pull/7 (not merged).
Implemented: **Krav 3** and **Krav 4**. Krav 1 and 2 read only. Tested with Playwright/Chromium against the live Lager API (offline, 500, HTML body, missing fields, stock) and measured overflow at 320/375/768/1280 px. The earlier run (`kmom10-questions.md`, 2026-10-08) is compared where the text has changed.

## Open questions

### Q1. The page still says "Kursmaterial uppdateras. Börja inte med kursmaterialet innan denna ruta är borta"
- **Where:** `kmom10.mdx`, top
- **Type:** outdated
- **What I wondered / got stuck on:** A student would not start. I proceeded since the teacher asked for the run.
- **Suggested fix:** Remove the box when releasing (already on your list).

### Q2. No study time, no reading and no `Öva` section on the page
- **Where:** `kmom10.mdx`
- **Type:** missing
- **What I wondered / got stuck on:** Every other kmom lists hours per section. Here nothing, and `index.mdx` maps Kmom10 to chapters 6 and 12 of the course book, but the page never mentions the reading. The genomgång video was removed (T26), so the "how much work is this" signal from it is gone too. Krav 3 took ~1.5 h and Krav 4 ~2 h for me; Krav 1 and 2 would be larger.
- **Suggested fix:** Add hours per requirement and the reading from the index table, or say there is none.

### Q3. Krav 3: "inklusive chatten" overlaps what the kmom06 exercise already does
- **Where:** `kmom10.mdx` Krav 3 vs `kunskap/azure_openai_api.mdx`
- **Type:** unclear
- **What I wondered / got stuck on:** The kmom06 listing already has try/catch, `response.ok`, status texts and a `showError`, so a student who followed it has nothing left to do for the chat except documenting it. The listing does not guard against a 200 response with the wrong shape (`result.choices[0]` threw, and the catch then said "Kunde inte nå chatten", which is misleading).
- **What I did about it:** Changed to `result.choices?.[0]?.message?.content` plus a format check and a separate message.
- **Suggested fix:** Say in Krav 3 that the chat is mostly done, and fix the optional chaining in the kmom06 listing.

### Q4. Krav 3: the list of calls is good, but "skapa order_items" breaks halfway
- **Where:** `kmom10.mdx` Krav 3, `kunskap/orderformular_for_webbshoppen.mdx`
- **Type:** unclear
- **What I wondered / got stuck on:** Same as run 1 Q13: if `POST /orders` works and an `order_items` call fails, "Försök igen" creates a duplicate order. The payment is already made, so the message must say that. The text does not mention this case, and "visa tydligt" gives no hint.
- **What I did about it:** Message states the payment is done; documented the limitation.
- **Suggested fix:** Accept it explicitly in the spec, or add one sentence about it.

### Q5. Krav 3 stock: "kontrolleras på nytt på ordersidan precis innan beställningen skickas" is ambiguous in the actual flow
- **Where:** `kmom10.mdx` Krav 3 bullet 2
- **Type:** unclear
- **What I wondered / got stuck on:** The order page pays first (Stripe) and creates the order afterwards. "Precis innan beställningen skickas" can mean before the Stripe session starts (stock can still stop the user) or before `POST /orders` (too late, the money is taken). I checked before the Stripe session was created. Also, the cart components only get `id` and `name` in kmom05 (`single-product` and `cart-item` listings), so the student must realise `stock` has to be passed through attributes, and that `cart.addProduct(id)` from kmom03/05 has no stock parameter. This is a bigger refactor than the text suggests.
- **What I did about it:** `stock` in the component `product` attribute, `addProduct(id, stock)` returning a boolean, a re-check in `buildItems()`.
- **Suggested fix:** Say "innan betalningen startar" and hint at how to get `stock` to the components.

### Q6. Krav 3: errors thrown inside Stripe's `fetchClientSecret` are invisible
- **Where:** `kunskap/integrera_stripe.mdx` code + Krav 3
- **Type:** other
- **What I wondered / got stuck on:** My first version put the stock check inside `fetchClientSecret`. Stripe swallowed the error into a `pageerror`, and the checkout div stayed empty with no message. A student doing the same ("wrap in try-catch") would not see why their try/catch does not work, because `initEmbeddedCheckout` handles the rejection itself.
- **What I did about it:** Moved the check before `initEmbeddedCheckout` and wrapped that in try/catch.
- **Suggested fix:** A tip in Krav 3 or the Stripe article.

### Q7. Krav 3: "felformaterat data" is now explained, but "testa genom att inte ha internet" still lacks the exact step for the Stripe and order pages
- **Where:** `kmom10.mdx` Krav 3
- **Type:** unclear
- **What I wondered / got stuck on:** Much better than run 1 (DevTools Offline and the `response.ok` explanation are now there). Remaining gap: how to test a malformed *response* without editing the server. DevTools "Local overrides" or a temporary change to the URL work but are not mentioned. I used Playwright route mocking, which a student does not have.
- **Suggested fix:** Suggest changing the URL/field name temporarily, or Local overrides.

### Q8. Krav 4: the pitfall list is a big improvement; two traps remain unmentioned
- **Where:** `kmom10.mdx` Krav 4
- **Type:** unclear
- **What I wondered / got stuck on:** Found on the starter code: (1) a `h1` with `3.25em` overflowing a 320 px screen (the order page was 443 px wide), (2) the chat form's `.input` has a fixed `width: 32rem` from `forms.css`, forcing the form wider than the screen (needs `min-width: 0` / `width: auto`). `thumbnail_url` is recommended in the text, but `cart-item` (kmom05 listing) and `category.html` (kmom02) use `image_url`, so the cart still loads full images unless the student notices. The text also gives no target widths or list of pages (run 1 Q4 still stands).
- **What I did about it:** Fixed all of them; switched the cart to `thumbnail_url`.
- **Suggested fix:** Add "rubriker med fast storlek, formulärfält med fast bredd" to the pitfall list, and change `cart-item` to `thumbnail_url` in kmom05.

### Q9. `responsiva-bilder.mdx`: the new "När du inte styr över bilderna" section works
- **Where:** `kunskap/responsiva-bilder.mdx`
- **Type:** other
- **What I wondered / got stuck on:** The run 1 gap is closed. Small things: the text says `image_url` is 1024x1024 and "flera MB", while kmom05 Q15 recorded images of ~28 MB total; `sizes="(min-width: 668px) 20vw, 100vw"` does not match a grid whose cards are 12rem+ wide. The `<img>` example shows `${product.thumbnail_url}` in a template, but the listing the student has (`single-product.js`) only has `thumbnail_url`, no `image_url`, in its `product` data, so `srcset` needs a change in `main.js` as well.
- **What I did about it:** Used `thumbnail_url` only (400 px is enough at 12rem), no `srcset`.
- **Suggested fix:** Mention that `image_url` must be passed on to the component for `srcset`.

### Q10. Krav 1B and Krav 2 (read only, not implemented)
- **Where:** `kmom10.mdx`
- **Type:** unclear
- **What I wondered / got stuck on:** Krav 1B now lists the four categories, file names and the link requirement ("så att de syns i presentationsvideon"), which closes run 1 Q6. The "video" is mentioned but the Presentation section now says a Zoom presentation, not a video, so "presentationsvideon" contradicts "Presentation" at the end. Krav 2 still says "samma mall" without saying which of the three earlier kmom templates (run 1 Q7), and gives no expected length.
- **Suggested fix:** Change "presentationsvideon" to "presentationen" and link the three analysis specs.

### Q11. Heading `Krav 4` vs `KRAV 4`
- **Where:** `kmom10.mdx` Krav 4, last paragraph says "under rubriken **KRAV 4**"
- **Type:** fixed
- **What I wondered / got stuck on:** Now consistent, run 1 Q8 is resolved.

### Q12. CI and PR
- **Where:** hand-in
- **Type:** tooling
- **What I did about it:** PR #7 against `efostud/webshop:main`, head `kmom10`. The diff includes the earlier stacked kmom commits. Lint passes locally. Not merged.

## Time spent vs. stated
| Section | Stated | Actual (rough) |
|---|---|---|
| Krav 3 | none | ~1.5 h |
| Krav 4 | none | ~1 h |
| Reflection | none | ~0.3 h |
| Krav 1, 2, presentation | none | not done |

## Things that worked well
- The Krav 3 text is now concrete: it lists the calls, explains `response.ok`, DevTools Offline and what "felformaterat" means. It was directly testable.
- The Krav 4 pitfall list found real problems in the starter code (`vh`, grid, image sizing).
- The `responsiva-bilder` "När du inte styr över bilderna" section answers run 1's biggest gap.
