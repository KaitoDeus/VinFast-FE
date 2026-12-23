import { describe, it, expect } from "vitest";
import { isJwtExpired } from "../api/client";

function makeJwt(payload: Record<string, unknown>): string {
  const b64 = (obj: Record<string, unknown>) =>
    Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.sig`;
}

describe("isJwtExpired", () => {
  it("returns true for missing or malformed tokens", () => {
    expect(isJwtExpired(null)).toBe(true);
    expect(isJwtExpired(undefined)).toBe(true);
    expect(isJwtExpired("")).toBe(true);
    expect(isJwtExpired("not-a-jwt")).toBe(true);
  });

  it("detects expired and near-expiring tokens with skew", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    expect(isJwtExpired(makeJwt({ exp: nowSec - 10 }))).toBe(true);
    expect(isJwtExpired(makeJwt({ exp: nowSec + 10 }), 30)).toBe(true);
  });

  it("accepts valid future tokens and tokens without exp claim", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    expect(isJwtExpired(makeJwt({ exp: nowSec + 3600 }))).toBe(false);
    expect(isJwtExpired(makeJwt({ sub: "admin" }))).toBe(false);
  });
});
