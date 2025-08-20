import type { AIProvider, AIModel, aiModels } from '@shared/schema';

export const providerInfo = {
  openai: {
    name: 'OpenAI',
    color: 'bg-blue-500',
    lightColor: 'bg-blue-100',
    textColor: 'text-blue-800',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'],
    description: "OpenAI's latest models including GPT-4",
  },
  anthropic: {
    name: 'Anthropic',
    color: 'bg-purple-600',
    lightColor: 'bg-purple-100', 
    textColor: 'text-purple-800',
    models: ['claude-sonnet-4-20250514', 'claude-3-7-sonnet-20250219', 'claude-3-haiku-20240307'],
    description: "Anthropic's Claude models",
  },
  gemini: {
    name: 'Google Gemini',
    color: 'bg-green-600',
    lightColor: 'bg-green-100',
    textColor: 'text-green-800', 
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-pro'],
    description: "Google's Gemini Pro models",
  },
  openrouter: {
    name: 'OpenRouter',
    color: 'bg-orange-600',
    lightColor: 'bg-orange-100',
    textColor: 'text-orange-800',
    models: ['openai/gpt-4o', 'anthropic/claude-3-opus:beta', 'anthropic/claude-3.5-sonnet', 'google/gemini-pro-1.5'],
    description: "Access multiple models through OpenRouter",
  },
  deepseek: {
    name: 'DeepSeek', 
    color: 'bg-red-600',
    lightColor: 'bg-red-100',
    textColor: 'text-red-800',
    models: ['deepseek-chat', 'deepseek-coder'],
    description: "DeepSeek coding and reasoning models",
  },
} as const;

export function getProviderFromModel(model: string): AIProvider {
  if (model.startsWith('gpt')) return 'openai';
  if (model.startsWith('claude')) return 'anthropic';
  if (model.startsWith('gemini')) return 'gemini';
  if (model.includes('/')) return 'openrouter';
  if (model.startsWith('deepseek')) return 'deepseek';
  return 'openai'; // default
}

export function getModelDisplayName(model: string): string {
  // Clean up model names for display
  const cleanName = model.replace(/^(openai\/|anthropic\/|google\/)/, '');
  
  switch (cleanName) {
    case 'gpt-4o':
      return 'GPT-4o';
    case 'gpt-4o-mini':
      return 'GPT-4o Mini';
    case 'gpt-3.5-turbo':
      return 'GPT-3.5 Turbo';
    case 'claude-sonnet-4-20250514':
      return 'Claude Sonnet 4';
    case 'claude-3-7-sonnet-20250219':
      return 'Claude 3.7 Sonnet';
    case 'claude-3-haiku-20240307':
      return 'Claude 3 Haiku';
    case 'claude-3-opus:beta':
      return 'Claude 3 Opus';
    case 'claude-3.5-sonnet':
      return 'Claude 3.5 Sonnet';
    case 'gemini-2.5-flash':
      return 'Gemini 2.5 Flash';
    case 'gemini-2.5-pro':
      return 'Gemini 2.5 Pro';
    case 'gemini-pro':
      return 'Gemini Pro';
    case 'gemini-pro-1.5':
      return 'Gemini Pro 1.5';
    case 'deepseek-chat':
      return 'DeepSeek Chat';
    case 'deepseek-coder':
      return 'DeepSeek Coder';
    default:
      return cleanName.toUpperCase();
  }
}
