import { NextRequest, NextResponse } from "next/server";
import { runERLCEngine, type ERLCTool } from "../../../../lib/erlc-engine";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };
const allowedTools = new Set<ERLCTool>([
  "assistant",
  "clothing",
  "els",
  "livery",
  "delivery",
  "developer",
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages = body?.messages as ChatMessage[] | undefined;
    const tool =
      typeof body?.tool === "string" && allowedTools.has(body.tool as ERLCTool)
        ? (body.tool as ERLCTool)
        : "assistant";

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
      return NextResponse.json(
        { error: "Send between 1 and 20 chat messages." },
        { status: 400 }
      );
    }

    const validMessages = messages.filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= 8000
    );

    const totalCharacters = validMessages.reduce(
      (total, message) => total + message.content.length,
      0
    );

    if (validMessages.length !== messages.length || totalCharacters > 20000) {
      return NextResponse.json(
        { error: "Your conversation is too long or contains an invalid message." },
        { status: 400 }
      );
    }

    const latestUserMessage = [...validMessages]
      .reverse()
      .find((message) => message.role === "user");

    if (!latestUserMessage) {
      return NextResponse.json(
        { error: "Add a user message so ERLC AI knows what to work on." },
        { status: 400 }
      );
    }

    const result = runERLCEngine({
      message: latestUserMessage.content,
      tool,
    });

    return NextResponse.json({
      reply: result.reply,
      model: "ERLC Local Engine v0.1",
      intent: result.intent,
      confidence: result.confidence,
      source: result.source,
    });
  } catch {
    return NextResponse.json(
      { error: "ERLC AI could not process that request. Please try again." },
      { status: 500 }
    );
  }
}
