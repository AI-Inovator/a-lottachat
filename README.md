# A-LottaChat

**Free Instagram DM automation — a Manychat alternative that you own.**

Someone comments a keyword on your post or reel, and A-LottaChat DMs them
your link within seconds. It also answers story replies and DM keywords,
and gives you a console with an inbox, your automations, a simple flow
builder and basic metrics. No subscription, no per-message fees, and your
audience data lives in your own account — not on a platform you're renting.

It runs on your own Cloudflare account (free to start) and talks to
Instagram through Instagram's official API.

## What it costs

- **A-LottaChat itself: free.** Open source, MIT license.
- **Cloudflare: free to start.** If your DMs get busy every day, Cloudflare's
  Workers Paid plan is $5 a month — that's Cloudflare's price, paid to them.
- **Optional extras:** phone alerts use the free ntfy app. AI-written replies
  are an optional beta that uses your own Anthropic key, only if you add one.

## What you need

- An **Instagram professional account** (Business or Creator — free to switch
  in the Instagram app: Settings → Account type and tools).
- A **Facebook login** (Meta's developer site uses it).
- A **computer** for setup. Some steps don't appear on a phone.

## How to set it up

You don't run anything yourself. Your AI assistant does the work and walks
you through the handful of clicks only you can make.

1. Download this folder (or clone the repo) onto your computer.
2. Open it with **Claude Code** or **ChatGPT Codex**.
3. Paste this message:

```
Please set up A-LottaChat for me using the skill in this folder. Run the
setup, walk me through anything only I can do one step at a time, and
don't stop until the two live tests pass.
```

Claude Code reads `SKILL.md`; Codex reads `AGENTS.md`. Both carry the same
operating contract: the assistant runs the setup script and the checks,
and you personally do the moments that must be yours —

- signing in to Cloudflare and clicking **Allow**,
- the Meta developer app steps (it walks you through them one at a time),
- pasting one secret (the Instagram app secret) into a file on your own
  computer — it never goes in chat, and the assistant never reads it,
- connecting your Instagram and accepting a tester invite,
- one test DM and one test comment from a second Instagram account.

When it's done you get: your console address, a `MY-SETUP.md` file in the
folder with your console password and your settings, and a working
comment-keyword automation you tested yourself.

## Day to day

- Your console is where you read DMs, build automations and change settings.
- `npm run check` is the health check — your assistant can run it any time.
- `npm run update` brings in new versions. In this edition updates are
  **review-first**: the assistant shows you what changed and only applies
  it when you say yes.
- Automated replies disclose that they're automated (on by default in this
  edition).

## Safety notes

- Your passwords and keys live in a `.env` file on your computer, encrypted
  into your Worker. Never paste them into a chat, and never commit `.env`.
- The console login throttles repeated password guesses.
- Everything processes on your Cloudflare account; there is no A-LottaChat
  server and nothing phones home.

## Credits

A-LottaChat is an edition of **FewChat**, the open-source Instagram DM
automation tool by Jason Cooperson, used under the MIT License (see
`LICENSE`). This edition adds the guided AI setup skills (`SKILL.md`,
`AGENTS.md`) and a set of safety patches recorded in `PATCHES.md`:
AI disclosure on by default, console login throttling, review-first
updates, owner-only permissions on secret files, and the Skool integration
removed.

Prepared by Aaron York (AGY).
