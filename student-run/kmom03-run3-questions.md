# kmom03 student run 3 — questions and friction

Run date: 2026-12-02
Base rebuild for the kmom06 re-run (branch `kmom03`, PR #3). Only new friction logged. The JS analysis in `reports/kmom03.md` and the reflection are **simulated** (no Network tab in this session).

## Open questions

### Q1. Cart exercise: module-level `const cart` (the cart icon) and a local `let cart` (the cart data) in the same file
- **Where:** `kunskap/en_varukorg_med_css_och_javascript.mdx`, final `cart.js` listing
- **Type:** unclear
- **What I wondered / got stuck on:** `const cart = document.getElementById("cart")` at the top and `let cart = JSON.parse(...)` inside `addToCart`. It works through shadowing, but it is an easy trap, and it comes back in kmom04/05 (see kmom05 run 3 Q3). A student who extends `addToCart` and uses `cart` thinking of the icon gets odd errors.
- **What I did about it:** Renamed to `cartObject` for the data.
- **Suggested fix:** Use `cartObject` (or `cartData`) for the data in all listings across kmom03–05, and `cartButton` for the icon.

### Q2. `.cart-count` has no markup or CSS in the exercise, only the assignment asks for it (still open, was run 1 Q8)
- **Where:** `uppgifter/webbshoppen_del_3.mdx`, requirement 3
- **Type:** missing
- **What I did about it:** `<span class="cart-count">` positioned absolutely on the icon, updated by `updateCartCount()` after every save.
- **Suggested fix:** One hint: "Skriv en funktion som räknar ihop antalet och anropa den varje gång varukorgen sparas."

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Övning + uppgift (agent) | 12 h | ~30 min |

## Things that worked well
- `models/products.js` is now in the exercise and `fetchProduct` unwraps `data`, so kmom03 → kmom04 connects.
- Article CSS passes the starter's stylelint config as is.
