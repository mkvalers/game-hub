import { create } from "zustand";
import type { ChatConversation, ChatMessage } from "@/entities/Chat";

interface ChatStore {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messages: ChatMessage[];
  isDrawerOpen: boolean;
  isLoading: boolean;

  setConversations: (conversations: ChatConversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  toggleDrawer: () => void;
  setLoading: (loading: boolean) => void;
  addConversation: (conversation: ChatConversation) => void;
  addMessage: (message: ChatMessage) => void;
  removeConversation: (id: string) => void;
}

const useChatStore = create<ChatStore>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isDrawerOpen: false,
  isLoading: false,

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (id) => set({ activeConversationId: id }),
  setMessages: (messages) => set({ messages }),

  toggleDrawer: () =>
    set((store) => ({ isDrawerOpen: !store.isDrawerOpen })),

  setLoading: (loading) => set({ isLoading: loading }),

  addConversation: (conversation) =>
    set((store) => ({ conversations: [...store.conversations, conversation] })),

  addMessage: (message) => {
    set((store) => ({
      messages: [...store.messages, message],
      conversations: store.conversations.map((c) =>
        c.id === message.conversationId
          ? { ...c, updatedAt: Date.now() }
          : c,
      ),
    }));
  },

  removeConversation: (id) =>
    set((store) => ({
      conversations: store.conversations.filter((c) => c.id !== id),
      messages: store.activeConversationId === id ? [] : store.messages,
      activeConversationId:
        store.activeConversationId === id ? null : store.activeConversationId,
    })),
}));

export default useChatStore;
