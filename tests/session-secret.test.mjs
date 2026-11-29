import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import { getSessionSecret, signSession, verifySession } from "../lib/session.ts";

const originalNodeEnv = process.env.NODE_ENV;
const originalSessionSecret = process.env.SESSION_SECRET;
const originalDjangoSecret = process.env.DJANGO_SECRET_KEY;

function restoreEnv() {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }

  if (originalSessionSecret === undefined) {
    delete process.env.SESSION_SECRET;
  } else {
    process.env.SESSION_SECRET = originalSessionSecret;
  }

  if (originalDjangoSecret === undefined) {
    delete process.env.DJANGO_SECRET_KEY;
  } else {
    process.env.DJANGO_SECRET_KEY = originalDjangoSecret;
  }
}

describe("Production Session Secret Hardening", () => {
  afterEach(() => {
    restoreEnv();
  });

  it("should succeed in production when SESSION_SECRET is configured", () => {
    process.env.NODE_ENV = "production";
    process.env.SESSION_SECRET = "test-prod-session-secret-with-sufficient-entropy-12345";

    const secret = getSessionSecret();
    assert.equal(secret, process.env.SESSION_SECRET);

    const token = signSession({
      token: "drf_token_123",
      userId: 1,
      email: "admin@designtemptation.com",
      is_staff: true,
    });
    const verified = verifySession(token);
    assert.ok(verified);
    assert.equal(verified.userId, 1);
    assert.equal(verified.is_staff, true);
  });

  it("should fail closed in production when SESSION_SECRET is missing or empty", () => {
    process.env.NODE_ENV = "production";
    delete process.env.SESSION_SECRET;
    process.env.DJANGO_SECRET_KEY = "some-django-secret-that-must-not-bypass-session-secret";

    assert.throws(
      () => getSessionSecret(),
      /SESSION_SECRET environment variable is required in production/
    );

    assert.throws(
      () =>
        signSession({
          token: "drf_token_123",
          userId: 1,
          email: "admin@designtemptation.com",
          is_staff: true,
        }),
      /SESSION_SECRET environment variable is required in production/
    );

    // verifySession must also fail closed (return null) rather than accepting any token
    process.env.SESSION_SECRET = "temporary-secret-to-mint";
    const mintedToken = signSession({
      token: "drf_token_123",
      userId: 1,
      email: "admin@designtemptation.com",
      is_staff: true,
    });

    process.env.SESSION_SECRET = "   ";
    assert.equal(verifySession(mintedToken), null);
  });

  it("should allow development fallback when NODE_ENV is not production", () => {
    process.env.NODE_ENV = "development";
    delete process.env.SESSION_SECRET;
    delete process.env.DJANGO_SECRET_KEY;

    const secret = getSessionSecret();
    assert.ok(secret.length > 0);

    const token = signSession({
      token: "drf_dev_token",
      userId: 42,
      email: "client@example.com",
      is_staff: false,
    });
    const verified = verifySession(token);
    assert.ok(verified);
    assert.equal(verified.userId, 42);
    assert.equal(verified.is_staff, false);
  });

  it("should reject tampered or invalid session tokens", () => {
    process.env.NODE_ENV = "production";
    process.env.SESSION_SECRET = "test-prod-session-secret-with-sufficient-entropy-12345";

    const token = signSession({
      token: "drf_token_abc",
      userId: 9,
      email: "customer@example.com",
      is_staff: false,
    });

    const [payloadB64, sig] = token.split(".");
    const forgedPayload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    forgedPayload.is_staff = true;
    const forgedB64 = Buffer.from(JSON.stringify(forgedPayload), "utf8").toString("base64url");

    assert.equal(verifySession(`${forgedB64}.${sig}`), null);
    assert.equal(verifySession("invalid.token.parts"), null);
    assert.equal(verifySession(""), null);
  });
});
