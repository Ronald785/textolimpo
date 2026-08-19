import bcrypt from "bcryptjs";
import type { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";

export const TEST_USER = {
  name: "Usuário de Teste",
  email: "teste@textolimpo.dev",
  password: "TesteSenha123",
};

// Idempotent: safe to call before every test run.
export async function seedTestUser() {
  const db = await getDb();
  const users = db.collection("users");
  const passwordHash = await bcrypt.hash(TEST_USER.password, 10);

  await users.updateOne(
    { email: TEST_USER.email },
    {
      $set: { name: TEST_USER.name, passwordHash },
      $setOnInsert: { email: TEST_USER.email, createdAt: new Date() },
    },
    { upsert: true },
  );

  const user = await users.findOne({ email: TEST_USER.email });
  if (!user) throw new Error("Falha ao criar usuário de teste");
  return user;
}

export async function clearTestUserData(userId: ObjectId) {
  const db = await getDb();
  await db.collection("corrections").deleteMany({ userId });
  await db.collection("chatConversations").deleteMany({ userId });
}
