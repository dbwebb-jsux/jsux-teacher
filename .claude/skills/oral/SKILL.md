---
name: oral
description: Set up and use scripts/oral.mjs for the oral presentation. Checks Node and the .env tokens (CANVAS_TOKEN, GITHUB_TOKEN), walks the teacher through creating missing tokens, verifies the setup, then opens a student's PR, reflections, deployed page and Canvas SpeedGrader page from a BTH acronym. Use when the teacher says "oral", "set up the oral script", "open student X" or gives an acronym for the oral exam, e.g. /oral noab21.
---

# Oral presentation helper

`scripts/oral.mjs <acronym> [kmom]` maps a BTH acronym to name and personnummer (Canvas), GitHub login (org SAML identity), PR, reflections folder, deployed page and Canvas SpeedGrader page. Read `CLAUDE.md` ("Scripts and setup") for the details. Argument to this skill: an acronym (then go to *Use*), or nothing / "setup" (then do *Setup*).

## Hard rules

- Tokens are secrets. Never ask the teacher to paste a token into the chat, never print, echo, cat, log or commit one. Only show variable names (`sed 's/=.*/=<hidden>/' .env`). `.env` is gitignored; keep it that way.
- The personnummer is personal data. Do not write it to files, memory, logs or commits. When testing, use the teacher's own test account (`<initials>stud`, e.g. `efostud`), not a real student, and mask the personnummer in output you show.
- The script is read-only. Do not change anything in Canvas, GitHub or the repos.

## Setup

1. **Node**: `node --version` must be 21 or newer (the script uses `process.loadEnvFile`). If not, tell the teacher to update Node.
2. **`.env`**: if missing, `cp .env.example .env`. Check which variables are empty or missing by name only. A teacher who also has `../canvas-gateway/.env` can skip tokens that exist there (the script falls back to it), but a token in the repo's `.env` is preferred.
3. **Missing `CANVAS_TOKEN`**: Canvas (bth.instructure.com) -> Account -> Settings -> Approved Integrations -> *New Access Token*. Tell the teacher to paste it into `.env` themselves (`$EDITOR .env`, or in this session `! $EDITOR .env`), not into the chat.
4. **Missing `GITHUB_TOKEN`**: a classic token (github.com/settings/tokens) with `repo`, `read:org` and `admin:org`, then *Configure SSO -> Authorize* for the `dbwebb-jsux` organization. `admin:org` is needed to read the org's SAML identities. Teacher edits `.env` themselves, as above.
5. **Verify**: run `scripts/oral.mjs <teacher's own *stud acronym> --no-open`, with the personnummer masked, e.g. `| sed -E 's/(Personnummer: +)[0-9]+/\1<hidden>/'`. Ask for the acronym if unknown. Diagnose by failing step:
   - `Canvas answered HTTP 401` -> bad or expired `CANVAS_TOKEN`.
   - `GitHub SAML lookup failed ... Bad credentials` -> bad `GITHUB_TOKEN`; a SAML/permission message -> missing `admin:org` or SSO not authorized.
   - `No student with login ...` -> wrong acronym, or not enrolled in course 7557.
   - `GitHub: (no SAML-linked GitHub account)` -> the student has not authorized via SSO; not a setup problem.
6. Report what was fixed and what still needs the teacher.

## Use

Run `scripts/oral.mjs <acronym> [kmom]` (default `kmom10`). It opens the PR, reflections folder, deployed page and SpeedGrader in the browser. Add `--no-open` if the teacher only wants the details printed. Summarize the printed lines briefly. Note whether the PR is open, closed or merged, and flag missing pieces (no PR, no GitHub link, no deployed page). Unless the teacher asked for the personnummer, do not repeat it in your summary.
