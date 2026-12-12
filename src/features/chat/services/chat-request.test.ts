import { describe, expect, it } from "vitest";
import type { ChatMessage } from "@/features/chat/entities/Chat";
import { buildChatRequest } from "./chat-request";

const message = (
  n: number,
  role: ChatMessage["role"] = n % 2 ? "user" : "assistant",
  content = `message ${n}`,
): ChatMessage => ({
  id: `m${n}`,
  conversationId: "c1",
  role,
  content,
  timestamp: n,
});

describe("buildChatRequest", () => {
  it("sends a short conversation verbatim along with the Chat Context", () => {
    const history = [message(1, "user", "Any good RPGs?"), message(2, "assistant", "Try [[Elden Ring]].")];

    expect(buildChatRequest(history, "Genres: RPG.")).toEqual({
      messages: [
        { role: "user", content: "Any good RPGs?" },
        { role: "assistant", content: "Try [[Elden Ring]]." },
      ],
      chatContext: "Genres: RPG.",
    });
  });

  it("sends 20 messages verbatim", () => {
    const history = Array.from({ length: 20 }, (_, i) => message(i + 1));

    const { messages } = buildChatRequest(history, "");

    expect(messages).toHaveLength(20);
    expect(messages[0]).toEqual({ role: "user", content: "message 1" });
  });

  it("past 20 messages, keeps the latest 15 and summarizes the rest", () => {
    const history = Array.from({ length: 21 }, (_, i) => message(i + 1));

    const { messages } = buildChatRequest(history, "");

    expect(messages).toHaveLength(16);
    expect(messages[0]).toEqual({
      role: "system",
      content:
        "[Previous conversation summary: User asked: message 1; Assistant answered: message 2; " +
        "User asked: message 3; Assistant answered: message 4; " +
        "User asked: message 5; Assistant answered: message 6]",
    });
    expect(messages[1]).toEqual({ role: "user", content: "message 7" });
    expect(messages[15]).toEqual({ role: "user", content: "message 21" });
  });
});
