// The request/response contract for POST /api/chat.
// Imported by the client (src/) and, type-only, by the handler (api/chat.ts).
// Keep this file free of runtime code so api/ never depends on src/ at runtime.

export type ChatRole = "user" | "assistant" | "system";

export interface ChatApiMessage {
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  messages: ChatApiMessage[];
  /** Plain-text Chat Context appended to the system prompt by the server. */
  chatContext?: string;
}

export interface ChatSuccessResponse {
  content: string;
}

export interface ChatErrorResponse {
  error: string;
}

export type ChatResponse = ChatSuccessResponse | ChatErrorResponse;
