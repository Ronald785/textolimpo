import { describe, expect, it } from "vitest";

import { LoginFormSchema, SignupFormSchema } from "@/lib/definitions";

describe("SignupFormSchema", () => {
  it("accepts valid signup data", () => {
    const result = SignupFormSchema.safeParse({
      name: "Ronald Almeida",
      email: "ronald@example.com",
      password: "senha123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a short password", () => {
    const result = SignupFormSchema.safeParse({
      name: "Ronald",
      email: "ronald@example.com",
      password: "abc123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password without numbers", () => {
    const result = SignupFormSchema.safeParse({
      name: "Ronald",
      email: "ronald@example.com",
      password: "senhasenha",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = SignupFormSchema.safeParse({
      name: "Ronald",
      email: "not-an-email",
      password: "senha123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a name that is too short", () => {
    const result = SignupFormSchema.safeParse({
      name: "R",
      email: "ronald@example.com",
      password: "senha123",
    });
    expect(result.success).toBe(false);
  });
});

describe("LoginFormSchema", () => {
  it("accepts valid credentials", () => {
    const result = LoginFormSchema.safeParse({
      email: "ronald@example.com",
      password: "qualquer",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = LoginFormSchema.safeParse({
      email: "ronald@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = LoginFormSchema.safeParse({
      email: "not-an-email",
      password: "qualquer",
    });
    expect(result.success).toBe(false);
  });
});
