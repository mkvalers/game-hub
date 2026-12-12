// The single source of truth for chat history, persisted in IndexedDB via Dexie.
// All reads and writes of conversations and messages go through this module.
import Dexie, { type Table } from "dexie";
import type { ChatConversation, ChatMessage } from "@/features/chat/entities/Chat";

class ChatDB extends Dexie {
  conversations!: Table<ChatConversation, string>;
  messages!: Table<ChatMessage, string>;

  constructor() {
    // The database name and schema must stay compatible with data users already have.
    super("GameHubChat");
    this.version(1).stores({
      conversations: "id, createdAt",
      messages: "id, conversationId, timestamp",
    });
  }
}

const chatDB = new ChatDB();

export async function createConversation(id: string, title: string): Promise<void> {
  const now = Date.now();
  await chatDB.conversations.put({ id, title, createdAt: now, updatedAt: now });
}

export async function addMessage(message: ChatMessage): Promise<void> {
  await chatDB.transaction("rw", chatDB.messages, chatDB.conversations, async () => {
    await chatDB.messages.put(message);
    await chatDB.conversations.update(message.conversationId, {
      updatedAt: message.timestamp,
    });
  });
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  return chatDB.messages
    .where("conversationId")
    .equals(conversationId)
    .sortBy("timestamp");
}

/** Conversations, most recently used first. */
export async function getConversations(): Promise<ChatConversation[]> {
  // There is no updatedAt index (adding one would change the schema), and the
  // number of conversations is small, so sort in memory.
  const conversations = await chatDB.conversations.toArray();
  return conversations.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteConversation(id: string): Promise<void> {
  await chatDB.transaction("rw", chatDB.messages, chatDB.conversations, async () => {
    await chatDB.messages.where("conversationId").equals(id).delete();
    await chatDB.conversations.delete(id);
  });
}
