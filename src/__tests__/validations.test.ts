import { describe, it, expect } from "vitest";
import { createPassportSchema } from "@/lib/validations";

describe("createPassportSchema", () => {
  const validInput = {
    agentName: "TestBot",
    dateOfCreation: "2024-01-15",
    frameworkOriginCode: "ANT",
    modelBase: "Claude 3.5 Sonnet",
    deployerName: "Acme Corp",
    deployerEmail: "test@acme.com",
    capabilities: ["conversational", "data-analysis"],
    description: "A test agent",
    tier: "BASIC" as const,
  };

  it("should accept valid input", () => {
    const result = createPassportSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("should reject empty agentName", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      agentName: "",
    });
    expect(result.success).toBe(false);
  });

  it("should reject invalid email", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      deployerEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("should reject empty capabilities array", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      capabilities: [],
    });
    expect(result.success).toBe(false);
  });

  it("should reject invalid tier", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      tier: "INVALID",
    });
    expect(result.success).toBe(false);
  });

  it("should accept PREMIUM tier", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      tier: "PREMIUM",
    });
    expect(result.success).toBe(true);
  });

  it("should accept optional fields", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      deployerGithub: "acme/repo",
      organizationName: "Acme Inc",
      secondaryOriginCode: "LCH",
    });
    expect(result.success).toBe(true);
  });

  it("should reject agentName over 100 chars", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      agentName: "a".repeat(101),
    });
    expect(result.success).toBe(false);
  });

  it("should reject description over 500 chars", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      description: "a".repeat(501),
    });
    expect(result.success).toBe(false);
  });

  it("should reject more than 20 capabilities", () => {
    const result = createPassportSchema.safeParse({
      ...validInput,
      capabilities: Array.from({ length: 21 }, (_, i) => `cap-${i}`),
    });
    expect(result.success).toBe(false);
  });
});
