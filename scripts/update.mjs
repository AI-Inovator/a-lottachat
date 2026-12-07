#!/usr/bin/env node
// FewChat's updater — review first, apply on a yes.
//
// Upstream's `npm run update` pulled the newest code and put it live in one motion. This fork splits it:
// fetch, show exactly what would change (commits + files), and only pull, install and deploy after the
// owner types "yes". Run without a terminal it prints the summary and stops: applying an update is a
// person's decision here, never an agent's or a script's.

import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline";

const run = (cmd, args, { shell = false, show = false } = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", shell, stdio: show ? "inherit" : ["pipe", "pipe", "pipe"] });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};
const git = (...args) => run("git", args);

function ask(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (raw) => {
      rl.close();
      resolve(raw.trim());
    });
  });
}

const fetched = git("fetch", "--quiet");
if (!fetched.ok) {
  console.error("Couldn't fetch the newest FewChat (check your internet connection):\n" + fetched.out.trim());
  process.exit(1);
}
const upstream = git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}");
if (!upstream.ok) {
  console.error("This copy isn't tracking an upstream branch, so there is nothing to update from.");
  process.exit(1);
}
const up = upstream.out.trim();

const commits = git("log", "--oneline", `HEAD..${up}`);
if (!commits.ok) {
  console.error("Couldn't compare this copy with the newest FewChat:\n" + commits.out.trim());
  process.exit(1);
}
if (!commits.out.trim()) {
  console.log("FewChat is already up to date.");
  process.exit(0);
}

console.log("A newer FewChat is available. What would change:\n");
console.log(commits.out.trim());
const stat = git("diff", "--stat", `HEAD..${up}`);
if (stat.ok) console.log("\n" + stat.out.trim());
console.log(`\nRead the full diff before deciding:  git diff HEAD..${up}`);

if (!process.stdin.isTTY) {
  console.log("\nNot applying: updates are confirmed by the owner in a terminal. Run `npm run update` there.");
  process.exit(0);
}
const answer = await ask("\nApply this update and put it live? Type yes: ");
if (answer !== "yes") {
  console.log("Not applied. Nothing changed.");
  process.exit(0);
}

const pulled = git("pull", "--ff-only");
if (!pulled.ok) {
  console.error("The update didn't apply cleanly (this copy has local changes the new version can't fast-forward over):\n" + pulled.out.trim());
  process.exit(1);
}
const installed = run("npm ci --no-audit --no-fund", [], { shell: true, show: true });
if (!installed.ok) {
  console.error("Installing the new version's tools failed (see above).");
  process.exit(1);
}
const deployed = run(process.execPath, ["scripts/setup.mjs", "update"], { show: true });
if (!deployed.ok) {
  console.error("Putting the new version live failed (see above).");
  process.exit(1);
}
console.log("\nUpdated. Run `npm run check` if you want to be sure.");
