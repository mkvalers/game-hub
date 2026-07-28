import Dexie, { type Table } from "dexie";
import type { ChatConversation, ChatMessage } from "@/entities/Chat";

export class ChatDB extends Dexie {
  conversations!: Table<ChatConversation, string>;
  messages!: Table<ChatMessage, string>;

  constructor() {
    super("GameHubChat");
    this.version(1).stores({
      conversations: "id, createdAt",
      messages: "id, conversationId, timestamp",
    });
  }
}

export const chatDB = new ChatDB();

export async function createConversation(id: string, title: string): Promise<void> {
  await chatDB.conversations.put({
    id,
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
}

export async function addMessage(message: ChatMessage): Promise<void> {
  await chatDB.messages.put(message);
  await chatDB.conversations.update(message.conversationId, {
    updatedAt: Date.now(),
  });
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  return chatDB.messages
    .where("conversationId")
    .equals(conversationId)
    .sortBy("timestamp");
}

export async function getAllConversations(): Promise<ChatConversation[]> {
  return chatDB.conversations.orderBy("createdAt").reverse().toArray();
}

export async function deleteConversation(id: string): Promise<void> {
  await chatDB.messages.where("conversationId").equals(id).delete();
  await chatDB.conversations.delete(id);
}

export async function updateConversationTitle(
  id: string,
  title: string,
): Promise<void> {
  await chatDB.conversations.update(id, { title, updatedAt: Date.now() });
}
