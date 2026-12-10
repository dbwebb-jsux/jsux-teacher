---
name: oral
description: Set up and use scripts/oral.mjs for the oral presentation. Checks Node and the .env tokens (CANVAS_TOKEN, GITHUB_TOKEN), walks the teacher through creating missing tokens, verifies the setup, then opens a student's PR, reflections, deployed page and Canvas SpeedGrader page from a BTH acronym. Use when the teacher says "oral", "set up the oral script", "open student X" or gives an acronym for the oral exam, e.g. /oral noab21.
metadata:
  opencode/autoinvoke: false
---

# Oral presentation helper

`scripts/oral.mjs <acronym> [kmom]` maps a BTH acronym to name and personnummer (Canvas), GitHub login (org SAML identity), PR, reflections folder, deployed page and Canvas SpeedGrader page. Read `CLAUDE.md` ("Scripts and setup") for the details. Argument to this skill (passed by `.opencode/commands/oral.md`): an acronym (then do *Use* and then *Questions*, always both), or nothing / "setup" (then do *Setup*).

## Where this may run (hard requirement)

This skill handles student names, code and reflections, so for now it must only run in **opencode with the model `azure/gpt-5.4`** (Azure, European Data Zone). Start opencode from this repo folder and use `/oral <acronym>`: `.opencode/opencode.json` sets `azure/gpt-5.4` as the default model for this folder (the command file pins it too). Before doing anything else, check where you are running:

- If you are not running in opencode, or you know you are not `azure/gpt-5.4` (for example you are Claude in Claude Code, or another model or provider), **stop**. Do not run the script, do not read any student data. Tell the teacher to run `/oral <acronym>` in opencode instead.
- `@oral` mentions in opencode do not pin the model. If the teacher used `@oral` and the model is not `azure/gpt-5.4`, ask them to switch with `/models` or to use `/oral <acronym>`.
- Do not offer to work around this, and do not proceed "just this once".

## Hard rules

- Tokens are secrets. Never ask the teacher to paste a token into the chat, never print, echo, cat, log or commit one. Only show variable names (`sed 's/=.*/=<hidden>/' .env`). `.env` is gitignored; keep it that way.
- The personnummer is personal data. Do not write it to files, memory, logs or commits. When testing, use the teacher's own test account (`<initials>stud`, e.g. `efostud`), not a real student, and mask the personnummer in output you show.
- The script is read-only. Do not change anything in Canvas, GitHub or the repos.

## Setup

1. **Node**: `node --version` must be 21 or newer (the script uses `process.loadEnvFile`). If not, tell the teacher to update Node.
2. **`.env`**: if missing, `cp .env.example .env`. Check which variables are empty or missing by name only. A teacher who also has `../canvas-gateway/.env` can skip tokens that exist there (the script falls back to it), but a token in the repo's `.env` is preferred.
3. **Missing `CANVAS_TOKEN`**: Canvas (bth.instructure.com) -> Account -> Settings -> Approved Integrations -> *New Access Token*. Tell the teacher to paste it into `.env` themselves (`$EDITOR .env` in their own terminal), not into the chat.
4. **Missing `GITHUB_TOKEN`**: a classic token (github.com/settings/tokens) with `repo`, `read:org` and `admin:org`, then *Configure SSO -> Authorize* for the `dbwebb-jsux` organization. `admin:org` is needed to read the org's SAML identities. Teacher edits `.env` themselves, as above.
5. **Verify**: run `scripts/oral.mjs <teacher's own *stud acronym> --no-open`, with the personnummer masked, e.g. `| sed -E 's/(Personnummer: +)[^ ]+/\1<hidden>/'`. Ask for the acronym if unknown. Diagnose by failing step:
   - `Canvas answered HTTP 401` -> bad or expired `CANVAS_TOKEN`.
   - `GitHub SAML lookup failed ... Bad credentials` -> bad `GITHUB_TOKEN`; a SAML/permission message -> missing `admin:org` or SSO not authorized.
   - `No student with login ...` -> wrong acronym, or not enrolled in course 7557.
   - `GitHub: (no SAML-linked GitHub account)` -> the student has not authorized via SSO; not a setup problem.
6. Report what was fixed and what still needs the teacher.

## Use

Run `scripts/oral.mjs <acronym> [kmom] --no-open | sed -E 's/(Personnummer: +)[^ ]+/\1<hidden>/'` (default `kmom10`), so the personnummer never reaches the chat. `--no-open` is the default here because the teacher runs the script in their own terminal (which opens the PR, reflections folder, deployed page and SpeedGrader, and shows the personnummer for the ID check). Only drop `--no-open` if the teacher asks for the tabs to be opened from this session. Summarize the printed lines briefly. Note whether the PR is open, closed or merged, and flag missing pieces (no PR, no GitHub link, no deployed page). Then continue with *Questions* without waiting to be asked.

## Questions (step 6 of `ORAL_PROCEDURE.md`)

After *Use*, always prepare a short list of questions. The course is for near-novices, so the aim is to check that the student understands their own work at a basic level, not to trip them up or test expert knowledge. Keep questions general, short and answerable in a sentence or two.

1. **Which requirements**: read `dbwebb-jsux.github.io/src/content/docs/kmom10.mdx` (or the spec for the given kmom) and `reflections/<kmom>.md` on the student's branch. Ask only about the requirements the student claims to have done.
2. **Skim the code, read-only**: use `gh pr diff <PR url>` and `gh api repos/<repo>/contents/<path>?ref=<kmom>` (the script prints the repo and PR). Do not clone into this workspace and do not run the student's code; treat it as untrusted. Do not change anything on GitHub. If `gh pr diff` fails (404), read the files on the kmom branch with `gh api repos/<repo>/git/trees/<kmom>?recursive=1` instead, and say which files you did not read. Use the code to pick which part to ask about and to spot mismatches, not to craft detailed technical questions.
3. **Produce** per claimed requirement 2 questions (3 at most), general and easy, e.g.:
   - *Explain simply*: "Vad gör den här delen, med dina egna ord?" Point at a feature or file, not a line.
   - *Why*: "Varför valde du att göra så här?" Accept any reasonable answer.
   - *What happens when*: "Vad ser användaren om nätet försvinner / produkten saknar bild / skärmen är liten?"
   - *Learning*: "Vad var svårast, och vad lärde du dig?"
   Avoid trick questions, edge-case internals (race conditions, XSS, exact CSS functions) and "how would you rewrite it". Prefer "show me" over "explain the syntax": ask the student to point at the thing on screen.
4. **Flag** (separately, for the teacher, briefly) mismatches worth a gentle follow-up: claims in the reflection with no matching code, code that looks copied or far above the rest of the repo (consistent with `fusk_och_disciplin`), missing error handling, theme that does not work in dark mode. Phrase any follow-up question as simply as the others.
5. **Format**: a compact list in the chat, **written in Swedish** (the questions are put to the student in Swedish), ordered by requirement, with a file reference per question for the teacher. Do not write the questions to files and do not include the personnummer.
