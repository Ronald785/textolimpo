import { cache } from "react";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";

import { getSessionPayload } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

// Optimistic check: only reads the signed cookie, never touches the database.
export const verifySession = cache(async () => {
  const session = await getSessionPayload();
  if (!session?.userId) {
    redirect("/login");
  }
  return { userId: session.userId };
});

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSessionPayload();
  if (!session?.userId) return null;

  try {
    const db = await getDb();
    const user = await db
      .collection("users")
      .findOne(
        { _id: new ObjectId(session.userId) },
        { projection: { name: 1, email: 1 } },
      );

    if (!user) return null;

    return { id: user._id.toString(), name: user.name as string, email: user.email as string };
  } catch (error) {
    console.error("Falha ao carregar usuário atual", error);
    return null;
  }
});
