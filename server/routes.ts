import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatRequestSchema, insertConversationSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

// AI Provider imports
import OpenAI from "openai";
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from "@google/genai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get specific conversation with messages
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      const messages = await storage.getMessages(id);
      res.json({ conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  // Create new conversation
  app.post("/api/conversations", async (req, res) => {
    try {
      const validatedData = insertConversationSchema.parse(req.body);
      const conversation = await storage.createConversation(validatedData);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  // Delete conversation
  app.delete("/api/conversations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteConversation(id);
      if (!deleted) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Clear conversation messages
  app.delete("/api/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteMessages(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing messages:", error);
      res.status(500).json({ error: "Failed to clear messages" });
    }
  });

  // Chat endpoint - handles AI model requests
  app.post("/api/chat", async (req, res) => {
    try {
      const validatedData = chatRequestSchema.parse(req.body);
      const { conversationId, message, model, provider } = validatedData;

      // Get API keys from headers
      const openaiKey = req.headers['x-openai-key'] as string;
      const anthropicKey = req.headers['x-anthropic-key'] as string;
      const geminiKey = req.headers['x-gemini-key'] as string;
      const openrouterKey = req.headers['x-openrouter-key'] as string;
      const deepseekKey = req.headers['x-deepseek-key'] as string;

      let currentConversationId = conversationId;
      
      // Create new conversation if none provided
      if (!currentConversationId) {
        const conversation = await storage.createConversation({
          title: message.substring(0, 50) + (message.length > 50 ? "..." : ""),
        });
        currentConversationId = conversation.id;
      }

      // Save user message
      const userMessage = await storage.createMessage({
        conversationId: currentConversationId,
        role: "user",
        content: message,
        model: null,
        metadata: {},
      });

      let aiResponse = "";
      
      try {
        // Route to appropriate AI provider
        switch (provider) {
          case "openai":
            if (!openaiKey) {
              return res.status(400).json({ error: "OpenAI API key not provided" });
            }
            aiResponse = await handleOpenAI(openaiKey, model, message);
            break;

          case "anthropic":
            if (!anthropicKey) {
              return res.status(400).json({ error: "Anthropic API key not provided" });
            }
            aiResponse = await handleAnthropic(anthropicKey, model, message);
            break;

          case "gemini":
            if (!geminiKey) {
              return res.status(400).json({ error: "Gemini API key not provided" });
            }
            aiResponse = await handleGemini(geminiKey, model, message);
            break;

          case "openrouter":
            if (!openrouterKey) {
              return res.status(400).json({ error: "OpenRouter API key not provided" });
            }
            aiResponse = await handleOpenRouter(openrouterKey, model, message);
            break;

          case "deepseek":
            if (!deepseekKey) {
              return res.status(400).json({ error: "DeepSeek API key not provided" });
            }
            aiResponse = await handleDeepSeek(deepseekKey, model, message);
            break;

          default:
            return res.status(400).json({ error: "Unsupported AI provider" });
        }

        // Save AI response
        const assistantMessage = await storage.createMessage({
          conversationId: currentConversationId,
          role: "assistant", 
          content: aiResponse,
          model,
          metadata: { provider },
        });

        // Update conversation timestamp
        await storage.updateConversation(currentConversationId, {});

        res.json({
          conversationId: currentConversationId,
          userMessage,
          assistantMessage,
        });

      } catch (aiError) {
        console.error(`${provider} API Error:`, aiError);
        res.status(500).json({ 
          error: `Failed to get response from ${provider}`,
          details: aiError instanceof Error ? aiError.message : "Unknown error"
        });
      }

    } catch (error) {
      console.error("Error in chat endpoint:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to process chat request" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// AI Provider handlers
async function handleOpenAI(apiKey: string, model: string, message: string): Promise<string> {
  const openai = new OpenAI({ apiKey });
  
  const response = await openai.chat.completions.create({
    model: model.startsWith("gpt") ? model : "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    messages: [{ role: "user", content: message }],
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || "No response generated";
}

async function handleAnthropic(apiKey: string, model: string, message: string): Promise<string> {
  const anthropic = new Anthropic({ apiKey });

  const response = await anthropic.messages.create({
    model: model.startsWith("claude") ? model : "claude-sonnet-4-20250514", // The newest Anthropic model is "claude-sonnet-4-20250514", not "claude-3-7-sonnet-20250219", "claude-3-5-sonnet-20241022" nor "claude-3-sonnet-20240229"
    max_tokens: 2000,
    messages: [{ role: "user", content: message }],
  });

  return response.content[0]?.type === "text" ? response.content[0].text : "No response generated";
}

async function handleGemini(apiKey: string, model: string, message: string): Promise<string> {
  const genAI = new GoogleGenAI({ apiKey });

  const response = await genAI.models.generateContent({
    model: model.startsWith("gemini") ? model : "gemini-2.5-flash", // Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
    contents: message,
  });

  return response.text || "No response generated";
}

async function handleOpenRouter(apiKey: string, model: string, message: string): Promise<string> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5000", // Required by OpenRouter
      "X-Title": "AI Chat Hub", // Optional app name
    },
    body: JSON.stringify({
      model: model.includes("/") ? model : "openai/gpt-4o",
      messages: [{ role: "user", content: message }],
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`OpenRouter error response:`, errorText);
    
    if (response.status === 402) {
      throw new Error(`OpenRouter payment required: Please add credits to your OpenRouter account at https://openrouter.ai/credits`);
    } else if (response.status === 401) {
      throw new Error(`OpenRouter authentication failed: Please check your API key`);
    } else if (response.status === 400) {
      throw new Error(`OpenRouter bad request: Please check your model selection and request format`);
    }
    
    throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No response generated";
}

async function handleDeepSeek(apiKey: string, model: string, message: string): Promise<string> {
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model.startsWith("deepseek") ? model : "deepseek-chat",
      messages: [{ role: "user", content: message }],
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No response generated";
}
