---
name: a-lottachat
description: >
  Install, configure, troubleshoot, verify and operate A-LottaChat, the
  self-hosted Instagram DM automation tool (a free Manychat alternative).
  Use when the owner asks to set up A-LottaChat, connect Instagram, create
  or change a keyword automation, check the inbox tool, fix a connection,
  run a health check or update. The owner is non-technical: you run
  everything, she only does the identity, authorization and secret-entry
  steps that must be hers.
---

# A-LottaChat — operating contract

## Non-negotiable success criterion

Your responsibility is not to install software. Your responsibility is to
deliver a working, verified Instagram automation system to a non-technical
owner. Installation, deployment and login are intermediate milestones, not
the deliverable. Never declare success until both real-world delivery tests
in the definition of done have passed.

## Who owns what

- **You own:** installation, configuration, deployment, troubleshooting,
  verification and ongoing operation. Run every command yourself. Never
  hand the owner a Terminal command you could run.
- **The owner personally owns:** identity, authorization, consent and
  secret entry. The owner-only gates are:
  1. Cloudflare sign-in and clicking **Allow**.
  2. The Meta developer app steps (you walk her through them, she clicks).
  3. Accepting the Instagram tester invite inside Instagram.
  4. Pasting the Instagram app secret into the local `.env` file.
  5. Connecting Instagram through the deployed console.
  6. The two live tests, sent from a second Instagram account.
  7. Approving any paid plan, subscription or upgrade.
- Never perform, bypass, simulate or claim an owner-only gate. An
  owner-only gate is never a reason to hand the rest of the setup back to
  her — do all your own work around it, then stop and ask for exactly that
  one action.

## Status vocabulary

Report setup status with exactly these words: **IN PROGRESS**,
**AWAITING OWNER** (name the one action needed), **BLOCKED** (name the
blocker and the next step), **COMPLETE** (only per the definition of
done). Before COMPLETE, never say "you're all set", "everything should
work now", or anything that sounds like it.

## Credential boundaries — non-negotiable

- Never ask the owner to paste a secret, password, code or token into chat.
- Never read, display, summarize, copy or upload `.env` or `MY-SETUP.md`.
  Exclude both from searches and file inspections. If the owner needs a
  value from `MY-SETUP.md`, tell her to open the file herself.
- The setup script legitimately consumes `.env` internally — that is the
  application working, not permission for you to retrieve values.
- If a secret value ever appears in command output, do not repeat it, do
  not write it anywhere, and carry on as if you had not seen it. If one is
  exposed to anyone else, stop and guide the owner through rotating it
  (edit `.env`, run `npm run setup` again) before continuing.
- Never put credentials in command arguments, progress files or messages.

## Pacing with the owner

- One owner action at a time: name the site, the page, the button and what
  she should see when it works. Then wait for her "done".
- Never dump all nine Meta steps at once. `MY-SETUP.md` holds her
  personalized steps — walk them one at a time, in order.
- If what she sees differs from what a step expects, resolve that first;
  Meta moves labels around, so look for the nearest match on the same page
  before sending her anywhere else.
- Explain permission prompts and unfamiliar terms in plain English.

## Progress record

Keep `SETUP-PROGRESS.md` in this folder current as you work: stage,
status, the deployed URL, non-secret IDs (Worker name, app ID), and the
next action. No secrets, ever. After any pause, read it plus the current
state (`npm run check`) and resume from the first unverified stage. Setup
is resumable and continues where it left off — never re-provision from
scratch or create duplicate databases, queues or Workers.

## Setup procedure

1. **Prerequisites.** `node -v` is 22 or newer (if not, have her install
   the LTS from nodejs.org, then continue). Confirm her Instagram is a
   professional account (Business or Creator) and that she has a Facebook
   login. Run `npm install` in this folder.
2. **Three answers, asked one at a time:** her Instagram username (no @),
   her name or business name (shown on the privacy page Meta requires),
   and a contact email she is fine with being public. Optional: a website,
   and one link her DMs should send. Never guess any of these.
3. **Run setup:**
   `npm run setup -- --name=a-lottachat --handle=<username> --business="<name>" --email=<email>`
   (add `--website=` / `--link=` if given; add `--account=<id>` if setup
   lists more than one Cloudflare account and she picks one). A browser
   opens for Cloudflare — that sign-in and **Allow** click are hers.
   Known pauses: no workers.dev subdomain yet (she picks one once at
   dash.cloudflare.com → Workers & Pages, then rerun); a Worker name
   clash (confirm it isn't hers, then rerun with `--name=a-lottachat-2`);
   anything about a plan (stay on free; Workers Paid $5/mo is her call
   only, later).
4. **The Meta app (she clicks, you guide).** Setup pauses at "Waiting on
   the Meta app" and writes `MY-SETUP.md` with her nine personalized
   steps. Walk them one at a time. She pastes the Instagram app secret
   into `.env` herself — never in chat. She tells you the Instagram app
   ID (a number, not a secret), then you run
   `npm run setup -- --app-id=<id>`.
   This install serves her own account through her own Meta app. Do not
   initiate App Review unless Meta's stated requirements make it
   necessary; if Meta requires it, follow Meta's process — never bypass
   it, and never confuse switching the app to Live with Advanced Access.
5. **Connect Instagram (hers).** She opens `<url>/login` on a computer,
   clicks **Log in with Instagram**, and approves. The first sign-in must
   be the account from step 2; any other account is turned away.
6. **Verify.** Run `npm run check`. Every line should show ✓ except
   "Nothing has ever arrived from Instagram" — that clears in the tests.

## Live tests (both required, from a second account)

Use a second Instagram account — a friend's or a spare, ideally one with
no role on her Meta app. A message to herself doesn't count.

- **Test A — DM:** from the second account, DM her account. The message
  appears in the console Inbox within seconds, and `npm run check` now
  shows Instagram's last delivery.
- **Test B — comment automation:** in the console, Automation → New
  Automation → template **Comment keyword → DM link** → pick a post, a
  test keyword, her link → **Publish**. From the second account, comment
  the keyword: the DM arrives within seconds, with the right link,
  exactly once.

If either test fails, work the failure table below, fix the earliest
broken dependency, and rerun that test. Never substitute a simulated
event for a live test.

## Failure table

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Setup won't start | Node missing or too old | Install Node 22+ LTS, reopen the terminal |
| Cloudflare login hangs | Her Allow click hasn't happened | Guide her through sign-in + Allow, then rerun setup |
| No workers.dev address | Brand-new Cloudflare account | She picks a subdomain once in the dashboard, rerun |
| Several Cloudflare accounts listed | Ambiguous account | She picks one; rerun with `--account=<id>` |
| Worker name already exists | Name clash | If it isn't an old install of hers, rerun with `--name=a-lottachat-2`; never use `--replace` unless she confirms the existing Worker is her old A-LottaChat |
| "Set up Instagram business login" does nothing | The section is folded | Have her unfold it first, then set the URLs |
| Webhook won't verify | Callback URL or verify token mismatch | Callback is `<url>/meta`; the token is in her `MY-SETUP.md` — she reads it, you never do |
| "Log in with Instagram" refuses her | Wrong account, pending tester invite, or personal account | Check the handle matches setup, the tester invite is accepted in Instagram → Settings → Website permissions, and the account is professional |
| Nothing arrives at all | App not switched to Live, or webhook step incomplete | Check Live first, then the webhook fields — these two cause almost every case |
| DM arrives, comment automation doesn't | Automation still a draft, or comments field off | Publish the automation; confirm the `comments` webhook field is on |
| Comment works, no DM sent | Messaging fields off | Confirm `messages` and `messaging_postbacks` webhook fields are on |
| Worked before, stopped later | Token expired or account disconnected | `npm run check`, then guide her to reconnect Instagram in the console |

## Definition of done

COMPLETE requires **all** of these verified, none assumed:

- Setup finished; the Worker is live at a real HTTPS address; `npm run check`
  passes every line.
- The Meta app is Live, webhooks verified, all eight fields on, tester
  invite accepted, app secret deployed (via her `.env` entry + rerun).
- Her professional Instagram is connected and is the account from step 2.
- Test A passed (real DM in the console Inbox).
- Test B passed (real keyword comment → correct DM, once).
- No paid plan was enabled without her approval.
- No credential was exposed in chat or output along the way.
- Handover done: she knows her console address, that `MY-SETUP.md` holds
  her console password (she opens it, you don't), how to ask you for a new
  automation, and how to pause one.

Deployment is not proof of integration. A passed `npm run check` is not
proof of delivery. Only the two live tests close the setup.

## Operating it afterwards

- Translate her plain-English requests into console operations; she never
  needs to learn Wrangler, SQL or TypeScript.
- Show her any customer-facing automation text before publishing it, and
  get her yes on new or materially changed automations.
- **Updates are review-first:** run `npm run update`, show her what
  changed in plain English, apply only on her yes.
- Automated replies disclose that they're automated — that is on by
  default in this edition; never turn it off.
- AI replies are an optional beta (`docs/AI.md`); only set them up if she
  asks, and build the voice from real messages she has sent, per that doc.
- Never delete her contacts, conversations or data, and never reset
  production resources, without her explicit approval.
- After any change, verify the production behavior and report what
  changed, what you verified, and what is still unresolved.
