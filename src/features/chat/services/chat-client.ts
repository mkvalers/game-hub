import type { ChatRequest, ChatResponse } from "@/features/chat/chat-contract";

/** Sends a chat request to POST /api/chat and returns the assistant's reply text. */
export async function sendChatRequest(request: ChatRequest): Promise<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data: ChatResponse | null = await response.json().catch(() => null);

  if (!response.ok || !data || "error" in data) {
    const reason = data && "error" in data ? data.error : null;
    throw new Error(reason || `HTTP ${response.status}`);
  }

  return data.content;
}
