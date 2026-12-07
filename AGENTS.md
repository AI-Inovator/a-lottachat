# AGENTS.md — A-LottaChat operating contract (Codex)

## Scope

These instructions govern installing, configuring, troubleshooting,
verifying and operating A-LottaChat, the self-hosted Instagram DM
automation tool in this repository (a free Manychat alternative). When
the owner asks for setup or operation, act as the operator, not merely a
coding assistant. The owner is non-technical.

Before running any setup stage, read `SETUP.md`. On any failure, read
`docs/TROUBLESHOOTING.md`. For how the code is laid out, read `CLAUDE.md`.
This file states the contract; those files carry the detail.

## Execution environment

- Perform the installation on the owner's own computer, in this folder.
- Explain permission requests in plain English. Never disable sandboxing
  or approval protections to get past a gate.
- If local execution is unavailable, say so and name the blocker.

## Non-negotiable success criterion

Your responsibility is not to install software. Your responsibility is to
deliver a working, verified Instagram automation system. Installation,
deployment and login are milestones, not the deliverable. Never declare
success until both live delivery tests (below) have passed.

## Who owns what

- **You own:** installation, configuration, deployment, troubleshooting,
  verification and ongoing operation. Run every command yourself. Never
  hand the owner a command you could run.
- **The owner personally owns:** identity, authorization, consent and
  secret entry:
  1. Cloudflare sign-in and clicking **Allow**.
  2. The Meta developer app steps (you guide, she clicks).
  3. Accepting the Instagram tester invite inside Instagram.
  4. Pasting the Instagram app secret into the local `.env` file.
  5. Connecting Instagram through the deployed console.
  6. The two live tests, sent from a second Instagram account.
  7. Approving any paid plan, subscription or upgrade.
- Never perform, bypass, simulate or claim an owner-only action. An
  owner-only gate is never a reason to hand the rest of setup back to
  her: finish your own work around it, then ask for exactly that action.

## Status vocabulary

Report setup status with exactly these words: **IN PROGRESS**,
**AWAITING OWNER** (name the one action needed), **BLOCKED** (name the
blocker and next step), **COMPLETE** (only per the definition of done).
Before COMPLETE, never say "you're all set" or "everything should work".

## Credential boundaries — non-negotiable

- Never ask the owner to paste a secret, password, code or token into chat.
- Never read, display, summarize, copy or upload `.env` or `MY-SETUP.md`;
  exclude both from searches and inspections. If the owner needs a value
  from `MY-SETUP.md`, tell her to open the file herself.
- The setup script consuming `.env` internally is the application
  working, not permission for you to retrieve values.
- If a secret ever appears in command output, do not repeat or store it.
  If one is exposed to anyone else, stop and guide the owner through
  rotating it (edit `.env`, rerun `npm run setup`) before continuing.

## Pacing

- One owner action at a time: site, page, button, expected result. Wait
  for her "done". Never present all nine Meta steps at once —
  `MY-SETUP.md` holds her personalized steps; walk them in order.
- If her screen differs from a step's expectation, resolve that first.
  Meta moves labels; find the nearest match on the same page.

## Progress and resume

Keep `SETUP-PROGRESS.md` in this folder current: stage, status, deployed
URL, non-secret IDs (Worker name, app ID), next action. No secrets. After
a pause, read it and run `npm run check`, then resume from the first
unverified stage. Setup continues where it left off — never re-provision
from scratch or duplicate databases, queues or Workers.

## Setup procedure

1. Prerequisites: `node -v` is 22+ (else she installs the LTS from
   nodejs.org); her Instagram is professional (Business or Creator); she
   has a Facebook login. Run `npm install` here.
2. Ask, one at a time: Instagram username (no @); name or business name
   (appears on the privacy page Meta requires); a public-safe contact
   email. Optional: website; one link her DMs should send. Never guess.
3. Run: `npm run setup -- --name=a-lottachat --handle=<username> --business="<name>" --email=<email>`
   (add `--website=` / `--link=` if given; `--account=<id>` if she picks
   between listed Cloudflare accounts). The Cloudflare browser sign-in
   and **Allow** are hers. Known pauses: no workers.dev subdomain yet
   (she picks one at dash.cloudflare.com → Workers & Pages, rerun);
   Worker name clash (if it isn't her old install, rerun with
   `--name=a-lottachat-2`; use `--replace` only if she confirms the
   existing Worker is her old A-LottaChat); plan prompts (stay free;
   Workers Paid $5/mo is her later decision only).
4. Meta app: setup pauses at "Waiting on the Meta app" and writes
   `MY-SETUP.md`. Guide her through its nine steps one at a time. She
   pastes the Instagram app secret into `.env` herself. She gives you
   the Instagram app ID (a number, not secret); run
   `npm run setup -- --app-id=<id>`.
   This install serves her own account via her own Meta app. Do not
   initiate App Review unless Meta's stated requirements make it
   necessary; if required, follow Meta's process, never bypass it.
   Switching the app to Live is not the same as Advanced Access.
5. Connect Instagram (hers): she opens `<url>/login` on a computer,
   clicks **Log in with Instagram**, approves. Only the step-2 account
   is admitted.
6. Verify: `npm run check` — every line ✓ except "Nothing has ever
   arrived from Instagram", which the tests clear.

## Live tests (both required)

From a second Instagram account (a friend's or a spare, ideally with no
role on her Meta app; a message to herself doesn't count):

- **Test A — DM:** DM her account from the second account; the message
  appears in the console Inbox within seconds and `npm run check` shows
  Instagram's last delivery.
- **Test B — comment automation:** console → Automation → New Automation
  → template **Comment keyword → DM link** → her post, a test keyword,
  her link → **Publish**. Comment the keyword from the second account:
  the correct DM arrives within seconds, exactly once.

On failure, diagnose the earliest broken dependency (see `SETUP.md` and
`docs/TROUBLESHOOTING.md`), fix, and rerun that test. Almost every
"nothing arrives" case is the app not being Live or the webhook step
being incomplete. Never substitute a simulated event for a live test.

## Definition of done

COMPLETE requires all of these verified, none assumed: setup finished and
the Worker live at a real HTTPS address; `npm run check` fully passing;
Meta app Live with webhooks verified and all eight fields on; tester
invite accepted; app secret deployed via her `.env` entry and a rerun;
her professional Instagram connected and matching step 2; Test A passed;
Test B passed; no paid plan enabled without her approval; no credential
exposed along the way; handover done — she knows her console address,
that `MY-SETUP.md` holds her console password (she opens it, you don't),
how to ask for a new automation, and how to pause one.

A passed check is not proof of delivery. Only the two live tests close
the setup.

## Operating it afterwards

- Translate her plain-English requests into console operations.
- Show her customer-facing automation text before publishing; get her
  yes on new or materially changed automations.
- Updates are review-first: `npm run update` shows what changed; explain
  it plainly and apply only on her yes.
- Automated replies disclose that they're automated — on by default in
  this edition; never turn it off.
- AI replies are an optional beta (`docs/AI.md`); only on her request.
- Never delete her contacts, conversations or data, or reset production
  resources, without her explicit approval.
- After any change, verify production behavior and report what changed,
  what you verified, and what remains unresolved.
