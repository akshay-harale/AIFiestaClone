import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id).notNull(),
  role: varchar("role", { enum: ["user", "assistant"] }).notNull(),
  content: text("content").notNull(),
  model: text("model"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  metadata: jsonb("metadata").default({}).notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).pick({
  title: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  conversationId: true,
  role: true,
  content: true,
  model: true,
  metadata: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// API Provider types
export const aiProviders = [
  "openai",
  "anthropic", 
  "gemini",
  "openrouter",
  "deepseek"
] as const;

export type AIProvider = typeof aiProviders[number];

export const aiModels = {
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-3.5-turbo"],
  anthropic: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219", "claude-3-haiku-20240307"],
  gemini: ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-pro"],
  openrouter: ["openai/gpt-4o", "anthropic/claude-3-opus", "google/gemini-pro"],
  deepseek: ["deepseek-chat", "deepseek-coder"]
} as const;

export type AIModel = 
  | typeof aiModels.openai[number]
  | typeof aiModels.anthropic[number] 
  | typeof aiModels.gemini[number]
  | typeof aiModels.openrouter[number]
  | typeof aiModels.deepseek[number];

export const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  model: z.string(),
  provider: z.enum(aiProviders),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
