#!/usr/bin/env node
// Oral-presentation helper: from a BTH student acronym, print name + personnummer
// and open the student's PR, reflections folder, deployed page and Canvas SpeedGrader page.
//
// Usage: scripts/oral.mjs <acronym> [kmom] [--no-open]     (kmom defaults to kmom10)
// Needs CANVAS_TOKEN and GITHUB_TOKEN (SAML lookup needs admin:org), read from
// the repo's .env, falling back to $CANVAS_GATEWAY_DIR/.env (default ../canvas-gateway). Read-only.
// The personnummer is only printed to the terminal, never stored.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ORG = "dbwebb-jsux";
const COURSE_ID = 7557;
const CANVAS = "https://bth.instructure.com";
const ASSIGNMENTS = {
    kmom01: 69089, kmom02: 69090, kmom03: 69091,
    kmom04: 69092, kmom05: 69093, kmom06: 69094,
    kmom10: 69088,
};

const args = process.argv.slice(2);
const noOpen = args.includes("--no-open");
const [acronymArg, kmomArg = "kmom10"] = args.filter((a) => !a.startsWith("--"));
if (!acronymArg) {
    console.error("Usage: oral.mjs <acronym> [kmom] [--no-open]");
    process.exit(1);
}
const acronym = acronymArg.toLowerCase().replace(/@.*$/, "");
const kmom = kmomArg.toLowerCase();
// Real acronyms look like noab21; teacher test accounts look like efostud (<initials>stud).
if (!/^([a-z]{2,6}\d{2}|[a-z]{2,4}stud)$/.test(acronym)) die(`"${acronym}" does not look like a BTH acronym (e.g. noab21 or efostud).`);
if (!ASSIGNMENTS[kmom]) die(`No Canvas assignment configured for ${kmom}.`);

const here = dirname(fileURLToPath(import.meta.url));
// Tokens: the repo's own (gitignored) .env first, then the canvas-gateway one as fallback.
// Variables already set in the shell win over both.
const envFiles = [resolve(here, "../.env"), resolve(process.env.CANVAS_GATEWAY_DIR ?? resolve(here, "../../canvas-gateway"), ".env")];
for (const f of envFiles.filter(existsSync)) process.loadEnvFile(f);
for (const v of ["CANVAS_TOKEN", "GITHUB_TOKEN"]) if (!process.env[v]) die(`${v} missing in ${envFiles.join(" or ")}`);

function die(msg) {
    console.error(msg);
    process.exit(1);
}

async function canvas(path) {
    const res = await fetch(`${CANVAS}/api/v1${path}`, {
        headers: { authorization: `Bearer ${process.env.CANVAS_TOKEN}` },
    });
    if (!res.ok) die(`Canvas answered HTTP ${res.status} for ${path.split("?")[0]}`);
    return res.json();
}

async function github(path, init = {}) {
    return fetch(`https://api.github.com${path}`, {
        ...init,
        headers: {
            authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            accept: "application/vnd.github+json",
            "x-github-api-version": "2022-11-28",
            "user-agent": "jsux-oral",
            ...init.headers,
        },
    });
}

// 1. Canvas: acronym -> user (login_id is <acronym>@student.bth.se)
const candidates = await canvas(
    `/courses/${COURSE_ID}/users?enrollment_type[]=student&per_page=100&search_term=${encodeURIComponent(acronym)}`,
);
const loginId = `${acronym}@student.bth.se`;
const student = candidates.find((u) => u.login_id?.toLowerCase() === loginId);
if (!student) die(`No student with login ${loginId} in Canvas course ${COURSE_ID}.`);

// 2. GitHub: reverse SAML lookup (SSO identity nameId == login_id) -> GitHub login
async function githubLoginFor(email) {
    let after = null;
    for (;;) {
        const res = await github("/graphql", {
            method: "POST",
            body: JSON.stringify({
                query: `query($org: String!, $after: String) {
                    organization(login: $org) { samlIdentityProvider {
                        externalIdentities(first: 100, after: $after) {
                            pageInfo { hasNextPage endCursor }
                            nodes { user { login } samlIdentity { nameId } }
                        } } } }`,
                variables: { org: ORG, after },
            }),
        });
        const json = await res.json();
        const ids = json.data?.organization?.samlIdentityProvider?.externalIdentities;
        if (!ids) die(`GitHub SAML lookup failed: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
        const hit = ids.nodes.find((n) => n.samlIdentity?.nameId?.toLowerCase() === email);
        if (hit?.user) return hit.user.login;
        if (!ids.pageInfo.hasNextPage) return null;
        after = ids.pageInfo.endCursor;
    }
}
const login = await githubLoginFor(loginId);

// 3. Repo, PR and Pages for that login
let repo = null, pr = null, pagesUrl = null;
if (login) {
    for (const name of ["webshop"]) {
        const r = await github(`/repos/${login}/${name}`);
        if (r.ok) { repo = (await r.json()).full_name; break; }
    }
    if (!repo) { // renamed fork: pick a repo with "webshop" in the name
        const r = await github(`/users/${login}/repos?per_page=100`);
        repo = (r.ok ? await r.json() : []).find((x) => x.fork && /webshop/i.test(x.name))?.full_name ?? null;
    }
    if (repo) {
        const r = await github(`/repos/${repo}/pulls?state=all&base=main&head=${login}:${kmom}&per_page=10`);
        const pulls = r.ok ? await r.json() : [];
        pr = pulls[0] ?? null; // newest first
        const p = await github(`/repos/${repo}/pages`);
        pagesUrl = p.ok ? (await p.json()).html_url : `https://${login.toLowerCase()}.github.io/${repo.split("/")[1]}/`;
    }
}

// Reflections live on the kmom branch (reflections/kmomNN.md), not on main until merged.
const reflectionsUrl = repo ? `https://github.com/${repo}/tree/${kmom}/reflections` : null;
const speedGrader = `${CANVAS}/courses/${COURSE_ID}/gradebook/speed_grader?assignment_id=${ASSIGNMENTS[kmom]}&student_id=${student.id}`;

console.log(`Name:           ${student.name}`);
console.log(`Acronym:        ${acronym}`);
console.log(`Personnummer:   ${student.sis_user_id ?? "(not in Canvas)"}`);
console.log(`GitHub:         ${login ?? "(no SAML-linked GitHub account)"}`);
console.log(`Repo:           ${repo ?? "(not found)"}`);
console.log(`PR (${kmom}):     ${pr ? `${pr.html_url}  [${pr.merged_at ? "merged" : pr.state}]` : "(none found)"}`);
console.log(`Reflections:    ${reflectionsUrl ?? "(unknown)"}`);
console.log(`Deployed:       ${pagesUrl ?? "(unknown)"}`);
console.log(`Canvas:         ${speedGrader}`);

if (!noOpen) {
    for (const url of [pr?.html_url, reflectionsUrl, pagesUrl, speedGrader].filter(Boolean)) {
        execFileSync("xdg-open", [url], { stdio: "ignore" });
    }
}
