import { describe, it, expect } from "vitest";
import { createHash, randomBytes } from "crypto";

// Test API key format and hashing logic independently (no DB needed)
function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function generateRawKey(type: "SECRET" | "PUBLIC"): string {
  const prefix = type === "SECRET" ? "bp_sk_" : "bp_pk_";
  const random = randomBytes(24).toString("base64url");
  return `${prefix}${random}`;
}

describe("API Key Generation", () => {
  it("should generate SECRET keys with bp_sk_ prefix", () => {
    const key = generateRawKey("SECRET");
    expect(key).toMatch(/^bp_sk_/);
  });

  it("should generate PUBLIC keys with bp_pk_ prefix", () => {
    const key = generateRawKey("PUBLIC");
    expect(key).toMatch(/^bp_pk_/);
  });

  it("should generate keys of sufficient length", () => {
    const key = generateRawKey("SECRET");
    // bp_sk_ (6) + 32 chars base64url = ~38 chars
    expect(key.length).toBeGreaterThan(30);
  });

  it("should generate unique keys", () => {
    const keys = new Set<string>();
    for (let i = 0; i < 100; i++) {
      keys.add(generateRawKey("SECRET"));
    }
    expect(keys.size).toBe(100);
  });
});

describe("API Key Hashing", () => {
  it("should produce a 64-char hex hash", () => {
    const key = generateRawKey("SECRET");
    const hash = hashKey(key);
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("should produce consistent hashes for the same key", () => {
    const key = generateRawKey("SECRET");
    expect(hashKey(key)).toBe(hashKey(key));
  });

  it("should produce different hashes for different keys", () => {
    const key1 = generateRawKey("SECRET");
    const key2 = generateRawKey("SECRET");
    expect(hashKey(key1)).not.toBe(hashKey(key2));
  });
});
