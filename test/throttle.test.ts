import { describe, expect, it } from "vitest";
import { makeD1 } from "./d1shim";
import { clearLoginFailures, clientIp, loginBlocked, recordLoginFailure } from "../src/throttle";

const T0 = 1_700_000_000_000;
const MIN = 60_000;

describe("login throttling", () => {
  it("blocks after 10 failures inside 15 minutes, per IP, and the window slides", async () => {
    const d1 = makeD1();
    for (let i = 0; i < 9; i++) await recordLoginFailure(d1, "1.2.3.4", T0 + i * 1000);
    expect(await loginBlocked(d1, "1.2.3.4", T0 + 10_000)).toBe(false);
    await recordLoginFailure(d1, "1.2.3.4", T0 + 10_000);
    expect(await loginBlocked(d1, "1.2.3.4", T0 + 11_000)).toBe(true);
    expect(await loginBlocked(d1, "5.6.7.8", T0 + 11_000)).toBe(false); // a different IP is unaffected
    expect(await loginBlocked(d1, "1.2.3.4", T0 + 16 * MIN)).toBe(false); // the failures aged out
  });

  it("a successful login clears the count", async () => {
    const d1 = makeD1();
    for (let i = 0; i < 10; i++) await recordLoginFailure(d1, "1.2.3.4", T0 + i * 1000);
    expect(await loginBlocked(d1, "1.2.3.4", T0 + 10_000)).toBe(true);
    await clearLoginFailures(d1, "1.2.3.4");
    expect(await loginBlocked(d1, "1.2.3.4", T0 + 10_000)).toBe(false);
  });

  it("fails open when the table is missing, so a database problem never locks the owner out", async () => {
    const d1 = makeD1();
    await d1.prepare(`DROP TABLE login_attempts`).run();
    expect(await loginBlocked(d1, "1.2.3.4", T0)).toBe(false);
    await recordLoginFailure(d1, "1.2.3.4", T0); // must not throw
    await clearLoginFailures(d1, "1.2.3.4"); // must not throw
  });

  it("reads the client IP from the Cloudflare header", () => {
    expect(clientIp(new Request("https://x/login", { headers: { "CF-Connecting-IP": "9.9.9.9" } }))).toBe("9.9.9.9");
    expect(clientIp(new Request("https://x/login"))).toBe("unknown");
  });
});
