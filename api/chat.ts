import OpenAI from "openai";

const SYSTEM_PROMPT = `You are a helpful game discovery assistant for the Game Hub app. Your scope is exclusively video games and game-related topics.

Rules:
- Answer questions about video games, game genres, platforms, publishers, ratings, and game recommendations from your full training knowledge.
- The user may provide context about what they are currently browsing. Use that as helpful reference but do NOT limit your answers to it.
- Politely decline questions unrelated to video games or game discovery. Say: "I'm here to help with game-related questions only. Try searching or browsing the app for other topics!"
- Keep responses concise. Use plain text only. Use short paragraphs separated by a blank line instead.
- Do not invent game ratings, release dates, or prices. If you're not confident, say so.
- When mentioning a video game title, always wrap it in double square brackets like this: [[Game Name]]. Only game titles should be in brackets.`;

interface ChatRequestBody {
  messages: { role: "user" | "assistant" | "system"; content: string }[];
  ragContext?: string;
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === "GET") {
    const hasKey = !!process.env.DEEPSEEK_API_KEY;
    return new Response(JSON.stringify({ ok: true, keyConfigured: hasKey }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "DEEPSEEK_API_KEY is not configured on the server" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    const body: ChatRequestBody = await request.json();
    const { messages, ragContext } = body;

    const openai = new OpenAI({
      apiKey,
      baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
    });

    const systemContent = ragContext
      ? `${SYSTEM_PROMPT}\n\nReference data from the Game Hub:\n${ragContext}`
      : SYSTEM_PROMPT;

    const response = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemContent },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content || "";

    return new Response(JSON.stringify({ content }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("[api/chat] Error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
