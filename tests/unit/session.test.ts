import { describe, expect, it } from "vitest";

import { decryptSession, encryptSession } from "@/lib/session";

describe("session encrypt/decrypt", () => {
  it("round-trips a userId", async () => {
    const token = await encryptSession({ userId: "abc123" });
    const payload = await decryptSession(token);
    expect(payload?.userId).toBe("abc123");
  });

  it("returns null for an invalid token", async () => {
    const payload = await decryptSession("not-a-valid-token");
    expect(payload).toBeNull();
  });

  it("returns null for an undefined token", async () => {
    const payload = await decryptSession(undefined);
    expect(payload).toBeNull();
  });

  it("returns null for a tampered token", async () => {
    const token = await encryptSession({ userId: "abc123" });
    const tampered = token.slice(0, -2) + (token.at(-2) === "a" ? "bb" : "aa");
    const payload = await decryptSession(tampered);
    expect(payload).toBeNull();
  });
});
