import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getOpenAI } from "@/lib/openai";
import { getSessionPayload } from "@/lib/session";
import { getDb } from "@/lib/mongodb";

const MAX_MESSAGE_LENGTH = 4000;

type ChatMessage = { role: "user" | "assistant"; content: string };

interface ChatConversationDoc {
  userId: ObjectId;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export async function GET() {
  const session = await getSessionPayload();
  if (!session?.userId) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const db = await getDb();
  const conversation = await db
    .collection("chatConversations")
    .findOne({ userId: new ObjectId(session.userId) });

  return NextResponse.json({ messages: (conversation?.messages ?? []) as ChatMessage[] });
}

export async function POST(request: Request) {
  const session = await getSessionPayload();
  if (!session?.userId) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido" }, { status: 400 });
  }

  const { message } = (body ?? {}) as { message?: unknown };

  if (typeof message !== "string" || message.trim().length === 0) {
    return NextResponse.json({ error: "Informe uma mensagem" }, { status: 400 });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `A mensagem excede o limite de ${MAX_MESSAGE_LENGTH} caracteres` },
      { status: 400 },
    );
  }

  const db = await getDb();
  const conversations = db.collection<ChatConversationDoc>("chatConversations");
  const userId = new ObjectId(session.userId);

  const existing = await conversations.findOne({ userId });
  const history = (existing?.messages ?? []) as ChatMessage[];

  const userMessage: ChatMessage = { role: "user", content: message.trim() };

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.5,
      messages: [
        {
          role: "system",
          content:
            "Você é um assistente de escrita útil e direto, que conversa em português sobre textos, ideias e dúvidas do usuário.",
        },
        ...history.map((m) => ({ role: m.role, content: m.content })),
        userMessage,
      ],
    });

    const reply = completion.choices[0]?.message?.content?.trim();

    if (!reply) {
      return NextResponse.json({ error: "Não foi possível gerar uma resposta" }, { status: 502 });
    }

    const assistantMessage: ChatMessage = { role: "assistant", content: reply };

    await conversations.updateOne(
      { userId },
      {
        $push: { messages: { $each: [userMessage, assistantMessage] } },
        $setOnInsert: { userId, createdAt: new Date() },
        $set: { updatedAt: new Date() },
      },
      { upsert: true },
    );

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    if (error instanceof Error && error.message === "OPENAI_API_KEY não configurada") {
      return NextResponse.json({ error: "Servidor sem chave da OpenAI configurada" }, { status: 500 });
    }

    const status =
      typeof error === "object" && error !== null && "status" in error
        ? Number((error as { status?: unknown }).status) || 502
        : 502;

    return NextResponse.json({ error: "Falha ao processar a mensagem" }, { status });
  }
}
