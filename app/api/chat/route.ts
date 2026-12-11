import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };
const allowedTools = new Set(["assistant", "clothing", "els", "livery", "delivery", "developer"]);

const systemPrompt = `You are ERLC AI, a focused creative and development assistant for creators who make content for Roblox Emergency Response: Liberty County (ER:LC) communities and related Roblox experiences.

Help users plan and create:
- Roblox clothing concepts and template guidance
- Emergency lighting system (ELS) concepts, patterns, and implementation guidance
- Vehicle liveries and department graphics
- Delivery missions, routes, and scenario writing
- Roblox Studio and Lua development resources

Be practical, clear, and honest. Ask for missing requirements when necessary. Distinguish between a concept, a preview, and a tested downloadable asset. Never claim to have uploaded, installed, or tested something unless that action actually happened. Do not claim access to private ER:LC servers or proprietary game systems. Respect Roblox platform rules and intellectual property. When generating code, explain where it belongs and flag anything that needs testing in Roblox Studio.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages = body?.messages as ChatMessage[] | undefined;
    const tool = typeof body?.tool === "string" && allowedTools.has(body.tool) ? body.tool : "assistant";

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
      return NextResponse.json({ error: "Send between 1 and 20 chat messages." }, { status: 400 });
    }

    const validMessages = messages.filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= 8000
    );

    const totalCharacters = validMessages.reduce((total, message) => total + message.content.length, 0);
    if (validMessages.length !== messages.length || totalCharacters > 20000) {
      return NextResponse.json({ error: "Your conversation is too long or contains an invalid message." }, { status: 400 });
    }

    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ERLC AI is not connected yet. Add AI_API_KEY to your hosting environment to activate the assistant." },
        { status: 503 }
      );
    }

    const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.AI_MODEL || "gpt-4o-mini";
    const toolContext = tool === "assistant"
      ? "The user is chatting with the main ERLC AI assistant. Help route their request to the right creator workflow when useful."
      : `The user is working in the ${tool} studio. Focus the response on this creator workflow and produce a useful structured starting result.`;

    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 1400,
        messages: [
          { role: "system", content: `${systemPrompt}\n\nCurrent workspace: ${toolContext}` },
          ...validMessages,
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });

    const data = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const message = data?.error?.message || "The AI provider returned an error. Check your API settings.";
      return NextResponse.json({ error: message }, { status: upstream.status >= 500 ? 502 : upstream.status });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 });
    }

    return NextResponse.json({ reply, model });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "The AI request timed out. Please try again."
      : "Something went wrong while contacting the AI service.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}