import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useChatStore from "@/features/chat/stores/useChatStore";
import {
  addMessage,
  createConversation,
  getConversations,
  getMessages,
} from "@/features/chat/services/conversation-repository";
import { buildChatContext } from "@/features/chat/services/chat-context";
import { buildChatRequest } from "@/features/chat/services/chat-request";
import { sendChatRequest } from "@/features/chat/services/chat-client";
import type { ChatMessage } from "@/features/chat/entities/Chat";

const CHAT_CONTEXT_TIMEOUT_MS = 8000;
const TITLE_LENGTH = 50;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function newMessage(
  conversationId: string,
  role: ChatMessage["role"],
  content: string,
): ChatMessage {
  return { id: generateId(), conversationId, role, content, timestamp: Date.now() };
}

/** Resolves to `fallback` if `promise` takes longer than `ms`. */
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

/** Orchestrates a chat turn: persist the question, ask the assistant, persist the reply. */
const useChat = () => {
  const queryClient = useQueryClient();
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);
  const setLoading = useChatStore((s) => s.setLoading);
  const restored = useRef(false);

  // On first mount, reopen the most recently used conversation.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    getConversations().then((conversations) => {
      if (conversations.length > 0 && !useChatStore.getState().activeConversationId) {
        setActiveConversation(conversations[0].id);
      }
    });
  }, [setActiveConversation]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content) return;

      let conversationId = activeConversationId;
      if (!conversationId) {
        conversationId = generateId();
        await createConversation(conversationId, content.slice(0, TITLE_LENGTH));
        setActiveConversation(conversationId);
      }

      await addMessage(newMessage(conversationId, "user", content));
      setLoading(true);

      try {
        const [history, chatContext] = await Promise.all([
          getMessages(conversationId),
          withTimeout(buildChatContext(queryClient), CHAT_CONTEXT_TIMEOUT_MS, ""),
        ]);
        const reply = await sendChatRequest(buildChatRequest(history, chatContext));
        await addMessage(
          newMessage(
            conversationId,
            "assistant",
            reply || "Sorry, I couldn't generate a response.",
          ),
        );
      } catch (error) {
        const reason = error instanceof Error ? error.message : "Something went wrong";
        await addMessage(newMessage(conversationId, "assistant", `Error: ${reason}`));
      } finally {
        setLoading(false);
      }
    },
    [activeConversationId, setActiveConversation, setLoading, queryClient],
  );

  return { send };
};

export default useChat;
