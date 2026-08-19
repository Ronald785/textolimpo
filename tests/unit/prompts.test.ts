import { describe, expect, it } from "vitest";

import { isMode, MODES, MODE_LABELS } from "@/lib/prompts";

describe("isMode", () => {
  it("accepts each known mode", () => {
    for (const mode of MODES) {
      expect(isMode(mode)).toBe(true);
    }
  });

  it("rejects unknown values", () => {
    expect(isMode("inexistente")).toBe(false);
    expect(isMode(undefined)).toBe(false);
    expect(isMode(123)).toBe(false);
  });

  it("has a label for every mode", () => {
    for (const mode of MODES) {
      expect(MODE_LABELS[mode]).toBeTruthy();
    }
  });
});
