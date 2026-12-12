import { useLiveQuery } from "dexie-react-hooks";
import { getMessages } from "@/features/chat/services/conversation-repository";
import type { ChatMessage } from "@/features/chat/entities/Chat";

const NO_MESSAGES: ChatMessage[] = [];

/** Live list of a conversation's messages; re-renders whenever the repository changes. */
const useConversationMessages = (conversationId: string | null): ChatMessage[] =>
  useLiveQuery(
    () => (conversationId ? getMessages(conversationId) : NO_MESSAGES),
    [conversationId],
    NO_MESSAGES,
  );

export default useConversationMessages;
