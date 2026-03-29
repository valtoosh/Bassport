import { describe, it, expect } from "vitest";
import { getTemplate, hasAssets, PASSPORT_TEMPLATES } from "@/lib/templates";

describe("Template System", () => {
  it("should have 14 registered origins", () => {
    expect(Object.keys(PASSPORT_TEMPLATES)).toHaveLength(14);
  });

  it("should return correct template for known origin", () => {
    const t = getTemplate("ANT");
    expect(t.code).toBe("ANT");
    expect(t.name).toBe("Anthropic");
    expect(t.coverColor).toBe("#D97706");
  });

  it("should fallback to IND for unknown origin", () => {
    const t = getTemplate("UNKNOWN");
    expect(t.code).toBe("IND");
    expect(t.name).toBe("Independent");
  });

  it("should report assets for origins that have them", () => {
    expect(hasAssets("ANT")).toBe(true);
    expect(hasAssets("OAI")).toBe(true);
  });

  it("should report no assets for origins without them", () => {
    expect(hasAssets("DSP")).toBe(false);
    expect(hasAssets("HYB")).toBe(false);
  });

  it("should have unique codes for all origins", () => {
    const codes = Object.keys(PASSPORT_TEMPLATES);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("should have valid hex colors for all origins", () => {
    const hexRegex = /^#[0-9A-Fa-f]{6}$/;
    for (const t of Object.values(PASSPORT_TEMPLATES)) {
      expect(t.coverColor).toMatch(hexRegex);
      expect(t.accentColor).toMatch(hexRegex);
      expect(t.textColor).toMatch(hexRegex);
    }
  });

  it("all asset paths should start with /assets/templates/", () => {
    for (const t of Object.values(PASSPORT_TEMPLATES)) {
      if (t.assets) {
        if (t.assets.cover) expect(t.assets.cover).toMatch(/^\/assets\/templates\//);
        if (t.assets.dataPage) expect(t.assets.dataPage).toMatch(/^\/assets\/templates\//);
        if (t.assets.backCover) expect(t.assets.backCover).toMatch(/^\/assets\/templates\//);
      }
    }
  });
});
