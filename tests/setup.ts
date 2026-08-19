import { config } from "dotenv";
import path from "node:path";
import { afterAll } from "vitest";

import { closeDb } from "@/lib/mongodb";

config({ path: path.resolve(process.cwd(), ".env.test.local"), quiet: true });

afterAll(async () => {
  await closeDb();
});
