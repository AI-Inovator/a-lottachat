# PATCHES.md — what this fork changes, and why

Base: upstream `jasonc00person/fewchat` at commit `7193595` ("FewChat 2026.11.25-8959ba4"), audited read-only
before any change. Each patch is its own commit. Verified after all patches: `npm run typecheck` clean and
`npm test` 243/243 — the 239 upstream tests (updated only where a patch deliberately changes behavior) plus
4 new ones for the login throttle.

## 1. The AI disclosure line ships ON — `src/autonomy.ts`

Upstream ships `DISCLOSE = false`: the one-time "heads up, i use an AI assistant" line on the first autopilot
reply was switched off, with a comment citing California's bot law and "we can sort this out later". This fork
ships it on. Disclosure is the legal default for a sales bot in California; turning it off is now a deliberate
change an owner makes in code, not a default they inherit silently. The autopilot tests were updated to expect
the line (and to assert it is said exactly once per thread).

## 2. Console password attempts are throttled — `src/throttle.ts`, `migrations/login_throttle.sql`

Upstream had no rate limit on either password path: the `/login` form and the Basic-auth fallback compared the
password and that was all — the generated password's entropy was the only defense of a console that guards the
Instagram token. Now failed attempts are counted per client IP (`CF-Connecting-IP`) in D1: 10 failures inside
15 minutes and password checks stop until the window slides; a successful login clears the count. Wired into
the `/login` POST (`src/index.ts`) and into `role()` (`src/admin.ts`). Deliberately fail-open: a database
problem reads as "not blocked" and writes are best-effort, so a D1 hiccup can never lock the owner out of
their own console. Tests: `test/throttle.test.ts`. The migration applies automatically through setup/update.

## 3. Secret files are owner-only — `scripts/setup.mjs`

`.env` and `MY-SETUP.md` hold every password and key in plaintext (inherent to the design — setup needs them
locally). Setup now sets both to mode `0600` whenever it writes them, best-effort and a no-op on Windows.

## 4. Updates are reviewed before they land — `scripts/update.mjs`

Upstream's `npm run update` pulled the newest code and deployed it in one motion — a standing trust grant to
the upstream author's account. The new updater fetches, shows the commits and the diff stat (and how to read
the full diff), and pulls/installs/deploys only after the owner types "yes". Run without a terminal it prints
the summary and stops: applying an update is a person's decision, never a script's or an agent's.

## 5. The Skool integration is removed

Upstream read the owner's Skool group using their `auth_token` cookie — an unofficial, cookie-auth path
against skool.com — on three cron syncs (join verification, roster, community facts). This fork removes it:
the cron no longer schedules the syncs, setup no longer provisions `SKOOL_AUTH_TOKEN` (gone from
`SECRET_NAMES`, `.env.example`, the wrangler template and the `Env` type). The three modules stay in the tree
as dead code because live features import pure helpers from them (`TAP`, `norm`, `customerLine` — none of
which touch the network); `src/roster.ts` and `src/community.ts` take the token as an optional parameter type,
like `src/joins.ts` already did, so nothing can pass one in. `SKOOL_LINK` is unrelated and untouched: it is
just the owner's one link. (`scripts/backfill.mjs`'s `SKOOL_GROUP` string match also stays — it makes no Skool
calls; it only marks threads containing a link during a manual history import.)

## 6. Setup is owner-run — `SETUP.md`, `AGENTS.md`, `CLAUDE.md`

Upstream's SETUP.md was written as a runbook for a coding agent to execute setup with the owner's credentials.
This fork reframes it as the owner's manual: agents are told to point at it and stop. Development background
stays in CLAUDE.md as before.

## Deliberately unchanged

- **Plaintext `.env` on the owner's machine** — the design needs it; mitigated by patch 3.
- **The Instagram token stored in D1** — architectural: the Worker must hold a refreshable token somewhere.
  The mitigation is console access control, now throttled (patch 2).
- Everything else: flows, the Inbox, webhook signature verification, session cookies, the AI setter's
  guardrails (pause on manual reply, follow-up caps, refusal → handoff).

## Deploying

Unchanged from upstream — `npm run setup` on the owner's own Cloudflare account, run by the owner — with one
standing rule: try it on a spare Instagram professional account before any account that matters.

## 7. The A-LottaChat edition (Dec 6, 2026) — guided setup, new name

This fork is also distributed as **A-LottaChat**, an edition packaged for
a non-technical recipient to be set up by her own AI assistant. Changes
are documentation and naming only; the code and patches 1–5 are untouched.

- **Renamed:** `package.json` name and description, and the README
  (rewritten for the recipient). Internal names the installer depends on
  (`fewchat.config.json`, the generated `wrangler.jsonc` / `src/brand.ts`)
  deliberately keep their upstream names — setup rebuilds them from
  templates on every run. The install itself is named at setup time with
  `--name=a-lottachat`.
- **New files:** `SKILL.md` (Claude Code operating contract, also copied
  to `.claude/skills/a-lottachat/SKILL.md` for native discovery) and a
  rewritten `AGENTS.md` (the same contract for ChatGPT Codex).
- **Stance change from patch 6, deliberately scoped:** patch 6 made setup
  owner-run-only because upstream's runbook had an agent handling the
  owner's credentials end to end. The A-LottaChat contracts instead split
  the work: the assistant runs the script, the checks and the
  troubleshooting, while the credential-bearing moments stay owner-only
  and are enforced as gates — Cloudflare sign-in and Allow, the Meta app
  clicks, pasting the app secret into `.env` (never in chat; the
  assistant never reads `.env` or `MY-SETUP.md`), connecting Instagram,
  the live tests, and any paid-plan approval. `SETUP.md` and the
  `CLAUDE.md` intro were updated to match, so no file in the package
  tells the assistant to refuse the setup the contracts describe.
- **Completion is gated:** the contracts forbid declaring setup complete
  until `npm run check` passes and two live tests succeed — a real DM
  from a second account appearing in the console Inbox, and a published
  comment-keyword automation DMing back — because deployment and login
  alone proved, in the Sizlecut project, to be exactly where silent
  failure hides.
