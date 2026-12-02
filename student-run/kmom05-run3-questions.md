# kmom05 student run 3 — questions and friction

Run date: 2026-12-02
Base rebuild for the kmom06 re-run (branch `kmom05`, PR #5). Only new friction logged. Lighthouse numbers for my own shop are **real** (npx lighthouse 13, desktop, headless Chromium against localhost); the numbers for the three external shops are **simulated**. Reflection simulated. The add/increase/decrease/remove flow and the counter were clicked through in headless Chrome.

## Open questions

### Q1. The kmom04 `order.js` imports `clearCart` from `./cart.js`; the kmom05 refactor removes it
- **Where:** `kunskap/orderformular_for_webbshoppen.mdx` (`export { instantiateCartButtons, clearCart }`) vs. `kunskap/en_webbkomponent.mdx` + `uppgifter/webbshoppen_del_5.mdx` (move logic to `models/cart.js`)
- **Type:** contradiction
- **What I wondered / got stuck on:** If `views/cart.js` stops exporting `clearCart`, `order.js` fails at module link time (a missing named export is a SyntaxError), and the order page is dead without a clear message. Neither page mentions that `order.js` must change.
- **What I did about it:** `clearCart` moved to `models/cart.js`, `order.js` imports the model.
- **Suggested fix:** Add to the assignment tips: "Uppdatera också `order.js` så att den använder din gemensamma varukorgsmodell."

### Q2. Opening the cart panel on "add" has no path once the components take over
- **Where:** `kunskap/en_webbkomponent.mdx`, "Så säger en komponent till att varukorgen ska uppdateras"
- **Type:** missing
- **What I wondered / got stuck on:** In kmom03 `addToCart` ends with `openCart()`. The `cart-changed` event covers badge and panel contents, but a click on `+` in the product list should also open the panel, and the exercise has no snippet for it. A student gets a working but silently different behaviour.
- **What I did about it:** A second event, `cart-open`, dispatched by `single-product` and handled in the cart view.
- **Suggested fix:** Mention it in the exercise ("om du vill att varukorgen öppnas när man lägger till…") or say it may be dropped.

### Q3. Name clash `cart` between the imported model and local variables from kmom04
- **Where:** `kunskap/orderformular_for_webbshoppen.mdx` (`const cart = JSON.parse(...)` in `buildItems`/`handleSubmit`) vs. `import cart from "../models/cart.js"`
- **Type:** unclear
- **What I wondered / got stuck on:** In `order.js` the local `const cart = …` shadows the imported model, so `cart.clearCart()` threw "not a function" at the submit handler. See also kmom03 run 3 Q1.
- **What I did about it:** Renamed the locals to `cartObject`.
- **Suggested fix:** Use `cartObject` in the kmom03/04 listings.

### Q4. `escapeAttribute` is defined in `main.js` but the cart item needs it too
- **Where:** `kunskap/en_webbkomponent.mdx`, `escapeAttribute`; assignment tip about JSON strings
- **Type:** unclear
- **What I did about it:** Moved it to `components/escape.js` and imported it in both places.
- **Suggested fix:** Put it in a shared file in the exercise ("components/escape.js") from the start.

### Q5. Lighthouse: the page says "de fyra kategorierna" but current Lighthouse shows a fifth, "Agentic browsing"
- **Where:** `kunskap/google_lighthouse.mdx`, step 4; `uppgifter/analys_verktyg.mdx` tables
- **Type:** outdated
- **What I wondered / got stuck on:** Lighthouse 13 returned five category scores (`agentic-browsing` among them). The tables have four columns. A student with a current Chrome will ask whether to include it.
- **What I did about it:** Reported the four.
- **Suggested fix:** "Du kan se fler kategorier i nyare versioner, vi använder bara dessa fyra."

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Övningar + uppgift (agent) | 12 h | ~45 min incl. Lighthouse |

## Things that worked well
- The tip about `models/cart.js` and the `cart-changed` event made the refactor straightforward, no circular imports.
- `remove()` warning saved me; Lighthouse works headless with `npx lighthouse --preset=desktop`.
