const SYSTEM_PROMPT = `You are a helpful game discovery assistant for the Game Hub app. Your scope is exclusively video games and game-related topics.

Rules:
- Answer questions about video games, game genres, platforms, publishers, ratings, and game recommendations from your full training knowledge.
- The user may provide context about what they are currently browsing. Use that as helpful reference but do NOT limit your answers to it.
- Politely decline questions unrelated to video games or game discovery. Say: "I'm here to help with game-related questions only. Try searching or browsing the app for other topics!"
- Keep responses concise. Use plain text only. Use short paragraphs separated by a blank line instead.
- Do not invent game ratings, release dates, or prices. If you're not confident, say so.
- When mentioning a video game title, always wrap it in double square brackets like this: [[Game Name]]. Only game titles should be in brackets.`;

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatRequestBody {
  messages: ChatMessage[];
  ragContext?: string;
}

interface ChatErrorResponse {
  error: string;
}

interface ChatSuccessResponse {
  content: string;
}

type ChatResponse = ChatSuccessResponse | ChatErrorResponse;

interface VercelResponse {
  status(code: number): { json(data: ChatResponse): void };
}

interface VercelRequest {
  method: string;
  body: ChatRequestBody;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "DEEPSEEK_API_KEY not configured" });
  }

  try {
    const { messages, ragContext } = req.body;

    const systemContent = ragContext
      ? `${SYSTEM_PROMPT}\n\nReference data from the Game Hub:\n${ragContext}`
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
          messages: [
            { role: "system" as const, content: systemContent },
            ...messages,
          ],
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
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("[api/chat]", message);
    return res.status(500).json({ error: message });
  }
}
