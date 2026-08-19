import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";

import { getDb } from "@/lib/mongodb";
import { TEST_USER } from "../helpers/seed";

describe("MongoDB (textolimpo_test)", () => {
  it("connects against the test database, never the dev one", async () => {
    const db = await getDb();
    expect(db.databaseName).toBe("textolimpo_test");
  });

  it("finds the seeded test user", async () => {
    const db = await getDb();
    const user = await db.collection("users").findOne({ email: TEST_USER.email });

    expect(user).not.toBeNull();
    expect(user?.name).toBe(TEST_USER.name);
  });

  it("the seeded password hash matches the known test password", async () => {
    const db = await getDb();
    const user = await db.collection("users").findOne({ email: TEST_USER.email });

    const matches = await bcrypt.compare(TEST_USER.password, user?.passwordHash as string);
    expect(matches).toBe(true);
  });
});
