# kmom04 student run 3 — questions and friction

Run date: 2026-12-02
Base rebuild for the kmom06 re-run (branch `kmom04`, PR #4). Only new friction logged. The Stripe payment itself (test card in the embedded iframe) was **not** clicked through: I verified the iframe mounts (headless Chrome), `create-checkout-session` returns a client secret with the real API, the `session-status` error path shows my message, and `POST /orders` works with curl. The resource report and reflection are **simulated** (the CO2 numbers are made up).

## Open questions

### Q1. `hidden` on the "Beställ" button still does not work with the article's `.button` (still open, was run 2 Q4)
- **Where:** `kunskap/integrera_stripe.mdx` ("Knappen ska inte visas när varukorgen är tom, så göm den…") and `kunskap/orderformular_for_webbshoppen.mdx` (`.button { display: inline-block }`)
- **Type:** contradiction
- **What I wondered / got stuck on:** The text now says to hide the button but not how. `el.hidden = true` is the obvious way, but `.button { display: inline-block }` beats the UA rule `[hidden] { display: none }`, so the button stays visible. Hit it again in this run.
- **What I did about it:** `.cart-content .button[hidden] { display: none }`.
- **Suggested fix:** Show the one-line rule in the article, or hide it with a class toggled in `renderCartProducts()`.

### Q2. `clearCart()` in the article empties storage but not the open cart panel
- **Where:** `kunskap/orderformular_for_webbshoppen.mdx`, end
- **Type:** unclear
- **What I wondered / got stuck on:** After a successful order the cart panel (still open on `order.html`) shows the old rows until reload. The snippet only comments `updateCartCount() // din funktion`.
- **What I did about it:** `clearCart` also re-renders the panel.
- **Suggested fix:** Add "och rendera om varukorgen".

### Q3. Nothing says what the user sees after the order is created
- **Where:** same article, `handleSubmit`
- **Type:** missing
- **What I wondered / got stuck on:** After the order items are posted, the snippet ends. The form is still visible and `?session_id=` is still in the URL, so reload recreates the order (related: run 2 Q3).
- **What I did about it:** Hide the form and show a "Tack" text with the order number.
- **Suggested fix:** One sentence and a line in the snippet.

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Övningar + uppgift (agent) | 12 h | ~40 min |

## Things that worked well
- `models/orders.js` and `forms.css` are now in the article; the exercise code runs with `npm test` unchanged.
- The `session_id` error path with `response.ok` works against the live API.
