import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIProvider } from '@shared/schema';

interface APIKeyState {
  apiKeys: Record<AIProvider, string>;
  setAPIKey: (provider: AIProvider, key: string) => void;
  getAPIKey: (provider: AIProvider) => string | undefined;
  hasAPIKey: (provider: AIProvider) => boolean;
  testAPIKey: (provider: AIProvider, key: string) => Promise<boolean>;
}

export const useAPIKeyStore = create<APIKeyState>()(
  persist(
    (set, get) => ({
      apiKeys: {
        openai: '',
        anthropic: '',
        gemini: '',
        openrouter: '',
        deepseek: '',
      },

      setAPIKey: (provider, key) => {
        set((state) => ({
          apiKeys: {
            ...state.apiKeys,
            [provider]: key,
          },
        }));
      },

      getAPIKey: (provider) => {
        const { apiKeys } = get();
        return apiKeys[provider] || undefined;
      },

      hasAPIKey: (provider) => {
        const { apiKeys } = get();
        return Boolean(apiKeys[provider]?.trim());
      },

      testAPIKey: async (provider, key) => {
        if (!key?.trim()) return false;
        
        try {
          // Simple test request to validate API key
          const testMessage = "Hello";
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          
          // Set appropriate header based on provider
          switch (provider) {
            case 'openai':
              headers['x-openai-key'] = key;
              break;
            case 'anthropic':
              headers['x-anthropic-key'] = key;
              break;
            case 'gemini':
              headers['x-gemini-key'] = key;
              break;
            case 'openrouter':
              headers['x-openrouter-key'] = key;
              break;
            case 'deepseek':
              headers['x-deepseek-key'] = key;
              break;
          }

          const response = await fetch('/api/chat', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              message: testMessage,
              model: getDefaultModel(provider),
              provider,
            }),
          });

          return response.ok;
        } catch (error) {
          console.error(`API key test failed for ${provider}:`, error);
          return false;
        }
      },
    }),
    {
      name: 'ai-chat-api-keys',
    }
  )
);

function getDefaultModel(provider: AIProvider): string {
  switch (provider) {
    case 'openai':
      return 'gpt-4o';
    case 'anthropic':
      return 'claude-sonnet-4-20250514';
    case 'gemini':
      return 'gemini-2.5-flash';
    case 'openrouter':
      return 'openai/gpt-4o';
    case 'deepseek':
      return 'deepseek-chat';
    default:
      return 'gpt-4o';
  }
}
