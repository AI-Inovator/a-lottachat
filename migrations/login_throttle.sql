-- Failed console-login attempts per client IP (src/throttle.ts): the /login form and the Basic-auth fallback
-- count failures here and stop answering password checks for a while past the limit.
CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL -- ms
);
CREATE INDEX IF NOT EXISTS login_attempts_by_ip ON login_attempts (ip, at);
