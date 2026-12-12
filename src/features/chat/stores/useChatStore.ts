import { create } from "zustand";

// UI state only. Conversations and messages live in the conversation repository (Dexie).
interface ChatStore {
  isDrawerOpen: boolean;
  activeConversationId: string | null;
  isLoading: boolean;

  toggleDrawer: () => void;
  setActiveConversation: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
}

const useChatStore = create<ChatStore>((set) => ({
  isDrawerOpen: false,
  activeConversationId: null,
  isLoading: false,

  toggleDrawer: () => set((store) => ({ isDrawerOpen: !store.isDrawerOpen })),
  setActiveConversation: (id) => set({ activeConversationId: id }),
  setLoading: (loading) => set({ isLoading: loading }),
}));

export default useChatStore;
