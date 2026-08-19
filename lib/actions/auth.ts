"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

import { getDb } from "@/lib/mongodb";
import { createSession, deleteSession } from "@/lib/session";
import {
  LoginFormSchema,
  type LoginFormState,
  SignupFormSchema,
  type SignupFormState,
} from "@/lib/definitions";

export async function signup(
  _state: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  const validatedFields = SignupFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, email, password } = validatedFields.data;

  const db = await getDb();
  const users = db.collection("users");

  const existing = await users.findOne({ email });
  if (existing) {
    return { message: "Já existe uma conta com este email." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await users.insertOne({
    name,
    email,
    passwordHash,
    createdAt: new Date(),
  });

  await createSession(result.insertedId.toString());
  redirect("/");
}

export async function login(_state: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const validatedFields = LoginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { email, password } = validatedFields.data;

  const db = await getDb();
  const user = await db.collection("users").findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.passwordHash as string))) {
    return { message: "Email ou senha incorretos." };
  }

  await createSession(user._id.toString());
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
