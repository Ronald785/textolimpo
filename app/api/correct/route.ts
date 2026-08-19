import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getOpenAI } from "@/lib/openai";
import { isMode, SYSTEM_PROMPTS } from "@/lib/prompts";
import { getSessionPayload } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

const MAX_TEXT_LENGTH = 8000;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido" }, { status: 400 });
  }

  const { text, mode } = (body ?? {}) as { text?: unknown; mode?: unknown };

  if (typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json({ error: "Informe um texto" }, { status: 400 });
  }

  if (text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: `O texto excede o limite de ${MAX_TEXT_LENGTH} caracteres` },
      { status: 400 },
    );
  }

  if (!isMode(mode)) {
    return NextResponse.json({ error: "Modo inválido" }, { status: 400 });
  }

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPTS[mode] },
        { role: "user", content: text },
      ],
    });

    const result = completion.choices[0]?.message?.content?.trim();

    if (!result) {
      return NextResponse.json({ error: "Não foi possível gerar um resultado" }, { status: 502 });
    }

    const session = await getSessionPayload();
    if (session?.userId) {
      try {
        const db = await getDb();
        await db.collection("corrections").insertOne({
          userId: new ObjectId(session.userId),
          mode,
          inputText: text,
          resultText: result,
          createdAt: new Date(),
        });
      } catch (error) {
        console.error("Falha ao salvar histórico", error);
      }
    }

    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof Error && error.message === "OPENAI_API_KEY não configurada") {
      return NextResponse.json({ error: "Servidor sem chave da OpenAI configurada" }, { status: 500 });
    }

    const status =
      typeof error === "object" && error !== null && "status" in error
        ? Number((error as { status?: unknown }).status) || 502
        : 502;

    return NextResponse.json({ error: "Falha ao processar o texto" }, { status });
  }
}
