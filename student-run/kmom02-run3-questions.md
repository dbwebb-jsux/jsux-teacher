# kmom02 student run 3 — questions and friction

Run date: 2026-12-02
Purpose: rebuild the base for the kmom06 re-run in the fork `efostud/webshop` (branch `kmom02`, PR #2). Only new friction is logged; earlier entries (run 1/2) were not repeated. Reading, videos and the Canvas video were skipped. The reflection and the IKEA analysis report (`reports/kmom01.md`, `reports/kmom02.md`) are **simulated**.

## Open questions

### Q1. The article's `body` snippet uses `sans-serif`, the variables define `--text-font: serif`
- **Where:** `kunskap/ett_fargschema_for_var_webbshop.mdx`, "CSS-variabler" vs "Ett färgschema"
- **Type:** contradiction
- **What I wondered / got stuck on:** The first `body` snippet has `font-family: sans-serif;`, but a few paragraphs later `variables.css` defines `--header-font: sans-serif` and `--text-font: serif`, and the starter's `style.css` has `font-family: serif`. A student who copies the `body` snippet gets sans-serif body text and never uses the two font variables.
- **What I did about it:** Used `var(--text-font)` on `body` and `var(--header-font)` on headings.
- **Suggested fix:** Make the first `body` snippet use `var(--text-font)` (or drop the font line), and say that headings use `--header-font`.

### Q2. Only `body` is shown using the variables; the starter has more hard-coded colours (still open, was run 2 Q7)
- **Where:** same article, "Tema-väljare"
- **Type:** unclear
- **What I wondered / got stuck on:** `.container`, `.header` and `.footer` in the starter's `style.css` have `background-color: #fff` / `#333`. With only `body` converted, the dark theme still shows white boxes. I found this only by looking at the page.
- **What I did about it:** Converted all hard-coded colours to variables.
- **Suggested fix:** Add one sentence: "Gå igenom `style.css` och byt alla fasta färger mot variabler, annars ser det mörka temat halvfärdigt ut."

## Time spent vs. stated
| Section | Stated | Actual (rough) |
| Övning + uppgift (agent, without reading) | 12 h | ~25 min |

## Things that worked well
- The marked@18 import and the `album-description` wrapper work as written, the `&category=pop` filter works.
- Spec and the article are now consistent about `category.html`.
