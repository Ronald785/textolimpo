import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.test.local"), quiet: true });

import { closeDb } from "@/lib/mongodb";
import { seedTestUser } from "../helpers/seed";

export default async function globalSetup() {
  await seedTestUser();
  await closeDb();
}
