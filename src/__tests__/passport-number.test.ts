import { describe, it, expect } from "vitest";

// Test the passport number format independently (no DB needed)
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generatePassportNumber(): string {
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return `BP-${id}`;
}

describe("Passport Number Generation", () => {
  it("should start with BP- prefix", () => {
    const num = generatePassportNumber();
    expect(num).toMatch(/^BP-/);
  });

  it("should be exactly 11 characters (BP- + 8 chars)", () => {
    const num = generatePassportNumber();
    expect(num).toHaveLength(11);
  });

  it("should only contain allowed characters (no 0, O, 1, I)", () => {
    for (let i = 0; i < 100; i++) {
      const num = generatePassportNumber();
      const body = num.slice(3); // Remove BP-
      expect(body).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/);
      expect(body).not.toMatch(/[0OI1]/);
    }
  });

  it("should generate unique numbers", () => {
    const nums = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      nums.add(generatePassportNumber());
    }
    // With 32^8 possible combinations, 1000 should all be unique
    expect(nums.size).toBe(1000);
  });
});
