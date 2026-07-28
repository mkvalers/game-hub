import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useChatStore from "@/stores/useChatStore";
import {
  createConversation as dbCreateConversation,
  addMessage as dbAddMessage,
  getMessages as dbGetMessages,
  getAllConversations as dbGetAllConversations,
  deleteConversation as dbDeleteConversation,
  updateConversationTitle,
} from "@/services/chat-db";
import { extractChatContext } from "@/services/rag";
import type { ChatMessage } from "@/entities/Chat";
import { toaster } from "@/components/ui/toaster";

const MAX_RECENT_MESSAGES = 15;
const SUMMARIZE_THRESHOLD = 20;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const useChat = () => {
  const queryClient = useQueryClient();
  const store = useChatStore();
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    dbGetAllConversations().then((conversations) => {
      store.setConversations(conversations);
      if (conversations.length > 0) {
        store.setActiveConversation(conversations[0].id);
        dbGetMessages(conversations[0].id).then((messages) => {
          store.setMessages(messages);
        });
      }
    });
  }, [store]);

  const switchConversation = useCallback(
    async (id: string) => {
      store.setActiveConversation(id);
      const messages = await dbGetMessages(id);
      store.setMessages(messages);
    },
    [store],
  );

  const newConversation = useCallback(async () => {
    const id = generateId();
    const title = "New Chat";
    await dbCreateConversation(id, title);
    store.addConversation({
      id,
      title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    store.setActiveConversation(id);
    store.setMessages([]);
  }, [store]);

  const deleteConversation = useCallback(
    async (id: string) => {
      await dbDeleteConversation(id);
      store.removeConversation(id);
    },
    [store],
  );

  const send = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      let conversationId = store.activeConversationId;
      if (!conversationId) {
        conversationId = generateId();
        const title = text.slice(0, 50);
        await dbCreateConversation(conversationId, title);
        store.addConversation({
          id: conversationId,
          title,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        store.setActiveConversation(conversationId);
      }

      const userMessage: ChatMessage = {
        id: generateId(),
        conversationId,
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };

      store.addMessage(userMessage);
      dbAddMessage(userMessage);

      if (store.messages.length === 0) {
        const title = text.slice(0, 50);
        updateConversationTitle(conversationId, title);
      }

      store.setLoading(true);

      try {
        const ragContext = await extractChatContext(queryClient);

        const allMessages = [...store.messages, userMessage];

        let apiMessages: { role: string; content: string }[];

        if (allMessages.length > SUMMARIZE_THRESHOLD) {
          const recent = allMessages.slice(-MAX_RECENT_MESSAGES);
          const older = allMessages.slice(0, -MAX_RECENT_MESSAGES);
          const summary = older
            .filter((m) => m.role !== "system")
            .map(
              (m) =>
                `${m.role === "user" ? "User asked" : "Assistant answered"}: ${m.content.slice(0, 100)}`,
            )
            .join("; ");

          apiMessages = [
            {
              role: "system",
              content: `[Previous conversation summary: ${summary}]`,
            },
            ...recent.map((m) => ({ role: m.role, content: m.content })),
          ];
        } else {
          apiMessages = allMessages.map((m) => ({
            role: m.role,
            content: m.content,
          }));
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiMessages, ragContext }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({ error: "Request failed" }));
          throw new Error(err.error || `HTTP ${response.status}`);
        }

        const data = await response.json();

        const assistantMessage: ChatMessage = {
          id: generateId(),
          conversationId,
          role: "assistant",
          content: data.content || "Sorry, I couldn't generate a response.",
          timestamp: Date.now(),
        };

        store.addMessage(assistantMessage);
        dbAddMessage(assistantMessage);
      } catch (error) {
        const errMsg =
          error instanceof Error ? error.message : "Something went wrong";
        toaster.create({
          title: "Chat Error",
          description: errMsg,
          type: "error",
          duration: 5000,
        });

        const errorMessage: ChatMessage = {
          id: generateId(),
          conversationId,
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          timestamp: Date.now(),
        };

        store.addMessage(errorMessage);
        dbAddMessage(errorMessage);
      } finally {
        store.setLoading(false);
      }
    },
    [store, queryClient],
  );

  return {
    hydrate: () => {},
    send,
    switchConversation,
    newConversation,
    deleteConversation,
    messages: store.messages,
    conversations: store.conversations,
    activeConversationId: store.activeConversationId,
    isLoading: store.isLoading,
    isDrawerOpen: store.isDrawerOpen,
    toggleDrawer: store.toggleDrawer,
  };
};

export default useChat;
