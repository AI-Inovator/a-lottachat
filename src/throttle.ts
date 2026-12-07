// Login throttling for the console's password paths: the /login form (src/index.ts) and the Basic-auth
// fallback (src/admin.ts). Failed attempts are counted per client IP in D1 (table: migrations/login_throttle.sql);
// past the limit, password checks stop until the window slides by. There was no limit at all upstream: the
// generated password's entropy was the only defense.
//
// Deliberately fail-open: a database problem must never lock the owner out of their own console, so every
// error path reads as "not blocked" and every write is best-effort.

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

export const clientIp = (req: Request): string => req.headers.get("CF-Connecting-IP") ?? "unknown";

export async function loginBlocked(d1: D1Database, ip: string, now: number): Promise<boolean> {
  try {
    const row = await d1
      .prepare(`SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?1 AND at > ?2`)
      .bind(ip, now - WINDOW_MS)
      .first<{ n: number }>();
    return (row?.n ?? 0) >= MAX_FAILURES;
  } catch {
    return false;
  }
}

export async function recordLoginFailure(d1: D1Database, ip: string, now: number): Promise<void> {
  try {
    await d1.batch([
      d1.prepare(`INSERT INTO login_attempts (ip, at) VALUES (?1, ?2)`).bind(ip, now),
      d1.prepare(`DELETE FROM login_attempts WHERE at <= ?1`).bind(now - WINDOW_MS),
    ]);
  } catch {
    // best-effort: a failed write weakens the throttle, never the login
  }
}

export async function clearLoginFailures(d1: D1Database, ip: string): Promise<void> {
  try {
    await d1.prepare(`DELETE FROM login_attempts WHERE ip = ?1`).bind(ip).run();
  } catch {
    // best-effort
  }
}
