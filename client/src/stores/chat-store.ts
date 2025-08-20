import { create } from 'zustand';
import type { Conversation, Message, AIProvider, AIModel } from '@shared/schema';

interface ChatState {
  // Current conversation state
  currentConversation: Conversation | null;
  currentMessages: Message[];
  isLoading: boolean;
  error: string | null;

  // UI state
  selectedModel: string;
  selectedProvider: AIProvider;
  isTyping: boolean;

  // Actions
  setCurrentConversation: (conversation: Conversation | null) => void;
  setCurrentMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedModel: (model: string, provider: AIProvider) => void;
  setTyping: (typing: boolean) => void;
  clearCurrentChat: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  // Initial state
  currentConversation: null,
  currentMessages: [],
  isLoading: false,
  error: null,
  selectedModel: 'gpt-4o',
  selectedProvider: 'openai',
  isTyping: false,

  // Actions
  setCurrentConversation: (conversation) => {
    set({ currentConversation: conversation });
  },

  setCurrentMessages: (messages) => {
    set({ currentMessages: messages });
  },

  addMessage: (message) => {
    set((state) => ({
      currentMessages: [...state.currentMessages, message],
    }));
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  setError: (error) => {
    set({ error });
  },

  setSelectedModel: (model, provider) => {
    set({ selectedModel: model, selectedProvider: provider });
  },

  setTyping: (typing) => {
    set({ isTyping: typing });
  },

  clearCurrentChat: () => {
    set({
      currentConversation: null,
      currentMessages: [],
      error: null,
    });
  },
}));
