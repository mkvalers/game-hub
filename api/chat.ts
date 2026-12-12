// The only implementation of POST /api/chat. Vercel serves it in production,
// and vite.config.ts calls it during `npm run dev`.
// The system prompt lives here (server-only) so clients cannot change the assistant's rules.
import type {
  ChatRequest,
  ChatResponse,
} from "../src/features/chat/chat-contract";

const SYSTEM_PROMPT = `You are a helpful game discovery assistant for the Game Hub app. Your scope is exclusively video games and game-related topics.

Rules:
- Answer questions about video games, game genres, platforms, publishers, ratings, and game recommendations from your full training knowledge.
- The user may provide context about what they are currently browsing. Use that as helpful reference but do NOT limit your answers to it.
- Politely decline questions unrelated to video games or game discovery. Say: "I'm here to help with game-related questions only. Try searching or browsing the app for other topics!"
- Keep responses concise. Use plain text only. Use short paragraphs separated by a blank line instead.
- Do not invent game ratings, release dates, or prices. If you're not confident, say so.
- When mentioning a video game title, always wrap it in double square brackets like this: [[Game Name]]. Only game titles should be in brackets.`;

export interface ChatHandlerRequest {
  method?: string;
  body: ChatRequest;
}

export interface ChatHandlerResponse {
  status(code: number): { json(data: ChatResponse): void };
}

export default async function handler(
  req: ChatHandlerRequest,
  res: ChatHandlerResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "DEEPSEEK_API_KEY not configured" });
  }

  try {
    const { messages, chatContext } = req.body;

    const systemContent = chatContext
      ? `${SYSTEM_PROMPT}\n\nReference data from the Game Hub:\n${chatContext}`
      : SYSTEM_PROMPT;

    const response = await fetch(
      (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1") +
        "/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [{ role: "system", content: systemContent }, ...messages],
          temperature: 0.7,
          max_tokens: 1024,
        }),
      },
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(
        `DeepSeek API error (${response.status}): ${errText.slice(0, 200)}`,
      );
    }

    const data: { choices?: { message?: { content?: string } }[] } =
      await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    return res.status(200).json({ content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("[api/chat]", message);
    return res.status(500).json({ error: message });
  }
}
