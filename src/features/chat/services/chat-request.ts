import type { ChatMessage } from "@/features/chat/entities/Chat";
import type { ChatApiMessage, ChatRequest } from "@/features/chat/chat-contract";

/** Conversations longer than this are partly summarized before sending. */
const SUMMARIZE_THRESHOLD = 20;
/** How many of the latest messages are always sent verbatim. */
const MAX_RECENT_MESSAGES = 15;
/** How much of each older message survives into the summary. */
const SUMMARY_SNIPPET_LENGTH = 100;

const toApiMessage = (m: ChatMessage): ChatApiMessage => ({
  role: m.role,
  content: m.content,
});

function summarize(messages: ChatMessage[]): ChatApiMessage {
  const summary = messages
    .filter((m) => m.role !== "system")
    .map(
      (m) =>
        `${m.role === "user" ? "User asked" : "Assistant answered"}: ${m.content.slice(0, SUMMARY_SNIPPET_LENGTH)}`,
    )
    .join("; ");

  return {
    role: "system",
    content: `[Previous conversation summary: ${summary}]`,
  };
}

/** Turns a conversation's history into the body sent to POST /api/chat. */
export function buildChatRequest(
  history: ChatMessage[],
  chatContext: string,
): ChatRequest {
  if (history.length <= SUMMARIZE_THRESHOLD) {
    return { messages: history.map(toApiMessage), chatContext };
  }

  const older = history.slice(0, -MAX_RECENT_MESSAGES);
  const recent = history.slice(-MAX_RECENT_MESSAGES);

  return {
    messages: [summarize(older), ...recent.map(toApiMessage)],
    chatContext,
  };
}
