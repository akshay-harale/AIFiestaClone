import { useState, useRef, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useChatStore } from '@/stores/chat-store';
import { useAPIKeyStore } from '@/stores/api-key-store';
import { providerInfo, getProviderFromModel, getModelDisplayName } from '@/lib/ai-providers';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Send, Copy, ThumbsUp, ThumbsDown, MoreHorizontal, Trash2, MessageCircle, Lightbulb, Code, PenTool, TrendingUp, ChevronDown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { AIProvider } from '@shared/schema';

export function ChatInterface() {
  const [input, setInput] = useState('');
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const {
    currentConversation,
    currentMessages,
    selectedModel,
    selectedProvider,
    isTyping,
    setSelectedModel,
    setTyping,
    addMessage,
    setCurrentConversation,
    setCurrentMessages,
    clearCurrentChat,
  } = useChatStore();

  const { apiKeys, hasAPIKey } = useAPIKeyStore();

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isTyping]);

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      // Add API key header based on selected provider
      const apiKey = apiKeys[selectedProvider];
      if (!apiKey) {
        throw new Error(`No API key configured for ${providerInfo[selectedProvider].name}`);
      }

      switch (selectedProvider) {
        case 'openai':
          headers['x-openai-key'] = apiKey;
          break;
        case 'anthropic':
          headers['x-anthropic-key'] = apiKey;
          break;
        case 'gemini':
          headers['x-gemini-key'] = apiKey;
          break;
        case 'openrouter':
          headers['x-openrouter-key'] = apiKey;
          break;
        case 'deepseek':
          headers['x-deepseek-key'] = apiKey;
          break;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          conversationId: currentConversation?.id,
          message,
          model: selectedModel,
          provider: selectedProvider,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to get AI response');
      }

      return response.json();
    },
    onSuccess: (data) => {
      // Update conversation if it was created
      if (!currentConversation) {
        // Fetch the new conversation
        queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      }
      
      // Add both user and assistant messages
      addMessage(data.userMessage);
      addMessage(data.assistantMessage);
      
      setTyping(false);
    },
    onError: (error) => {
      console.error('Chat error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
      setTyping(false);
    },
  });

  const handleSendMessage = async () => {
    const message = input.trim();
    if (!message || chatMutation.isPending) return;

    if (!hasAPIKey(selectedProvider)) {
      toast({
        title: "API Key Required",
        description: `Please configure your ${providerInfo[selectedProvider].name} API key in settings`,
        variant: "destructive",
      });
      return;
    }

    setInput('');
    setTyping(true);
    chatMutation.mutate(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = async () => {
    if (!currentConversation) {
      clearCurrentChat();
      return;
    }

    try {
      await apiRequest('DELETE', `/api/conversations/${currentConversation.id}/messages`);
      setCurrentMessages([]);
      toast({
        title: "Success",
        description: "Chat cleared",
      });
    } catch (error) {
      console.error('Error clearing chat:', error);
      toast({
        title: "Error",
        description: "Failed to clear chat",
        variant: "destructive",
      });
    }
  };

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copied",
        description: "Message copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy message",
        variant: "destructive",
      });
    }
  };

  const handleUseQuickPrompt = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const getAvailableModels = () => {
    const models: Array<{
      model: string;
      provider: AIProvider;
      displayName: string;
      providerName: string;
      color: string;
      lightColor: string;
    }> = [];
    
    Object.entries(providerInfo).forEach(([provider, info]) => {
      if (hasAPIKey(provider as AIProvider)) {
        info.models.forEach(model => {
          models.push({
            model,
            provider: provider as AIProvider,
            displayName: getModelDisplayName(model),
            providerName: info.name,
            color: info.color,
            lightColor: info.lightColor,
          });
        });
      }
    });
    
    return models;
  };

  const availableModels = getAvailableModels();
  const currentModelInfo = availableModels.find(m => m.model === selectedModel && m.provider === selectedProvider);

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">
              {currentConversation ? currentConversation.title : 'New Chat'}
            </h1>
            
            {/* Model Selector */}
            <DropdownMenu open={isModelSelectorOpen} onOpenChange={setIsModelSelectorOpen}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="default"
                  className="bg-primary hover:bg-primary/90 text-white"
                >
                  <div className="w-2 h-2 bg-white rounded-full mr-2" />
                  <span className="text-sm font-medium">
                    {currentModelInfo ? currentModelInfo.displayName : 'Select Model'}
                  </span>
                  <ChevronDown className="w-4 h-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              
              <DropdownMenuContent className="w-64">
                <div className="p-2">
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 px-2">
                    Available Models
                  </div>
                  
                  {availableModels.length === 0 ? (
                    <div className="p-3 text-sm text-gray-500">
                      No models available. Configure API keys in settings.
                    </div>
                  ) : (
                    availableModels.map((modelInfo) => (
                      <DropdownMenuItem
                        key={`${modelInfo.provider}-${modelInfo.model}`}
                        onClick={() => {
                          setSelectedModel(modelInfo.model, modelInfo.provider);
                          setIsModelSelectorOpen(false);
                        }}
                        className="p-3 cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 ${modelInfo.lightColor} rounded-lg flex items-center justify-center`}>
                            <div className={`w-3 h-3 ${modelInfo.color} rounded-full`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{modelInfo.displayName}</p>
                            <p className="text-xs text-gray-500">{modelInfo.providerName}</p>
                          </div>
                          <div className="ml-auto">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                          </div>
                        </div>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleClearChat}
              className="text-gray-400 hover:text-gray-600"
            >
              <Trash2 className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {currentMessages.length === 0 && !isTyping && (
          // Welcome State
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <MessageCircle className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Start a conversation</h2>
            <p className="text-gray-500 mb-6">Ask anything and get responses from AI models</p>
            
            {/* Quick Prompts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <Button 
                variant="outline"
                className="p-4 h-auto text-left hover:border-primary/30 group"
                onClick={() => handleUseQuickPrompt("Explain quantum computing in simple terms")}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-primary">Explain a complex topic</h3>
                    <p className="text-sm text-gray-500 mt-1">Get clear explanations in simple terms</p>
                  </div>
                </div>
              </Button>

              <Button 
                variant="outline"
                className="p-4 h-auto text-left hover:border-primary/30 group"
                onClick={() => handleUseQuickPrompt("Help me debug this Python code")}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Code className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-primary">Debug code</h3>
                    <p className="text-sm text-gray-500 mt-1">Get help with programming issues</p>
                  </div>
                </div>
              </Button>

              <Button 
                variant="outline"
                className="p-4 h-auto text-left hover:border-primary/30 group"
                onClick={() => handleUseQuickPrompt("Write a creative short story about time travel")}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <PenTool className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-primary">Creative writing</h3>
                    <p className="text-sm text-gray-500 mt-1">Generate creative content and stories</p>
                  </div>
                </div>
              </Button>

              <Button 
                variant="outline"
                className="p-4 h-auto text-left hover:border-primary/30 group"
                onClick={() => handleUseQuickPrompt("Summarize the latest trends in AI technology")}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 group-hover:text-primary">Research & analysis</h3>
                    <p className="text-sm text-gray-500 mt-1">Get insights on current topics</p>
                  </div>
                </div>
              </Button>
            </div>
          </div>
        )}

        {/* Messages */}
        {currentMessages.map((message) => (
          <div 
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.role === 'user' ? 'justify-end' : ''
            }`}
          >
            {message.role === 'user' ? (
              <>
                <div className="max-w-3xl">
                  <div className="bg-primary text-white rounded-2xl rounded-br-md px-4 py-3">
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  <div className="flex items-center justify-end space-x-2 mt-2">
                    <span className="text-xs text-gray-500">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-medium">U</span>
                </div>
              </>
            ) : (
              <>
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-3 h-3 bg-primary rounded-full" />
                </div>
                <div className="max-w-3xl">
                  <div className="bg-gray-50 rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <Badge 
                        variant="secondary" 
                        className={`${providerInfo[(message.metadata as { provider?: AIProvider })?.provider || 'openai']?.lightColor || 'bg-primary/10'} ${providerInfo[(message.metadata as { provider?: AIProvider })?.provider || 'openai']?.textColor || 'text-primary'} text-xs font-medium`}
                      >
                        {getModelDisplayName(message.model || 'Unknown')}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleCopyMessage(message.content)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="prose prose-sm max-w-none">
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Button variant="ghost" size="sm" className="p-1 text-gray-400 hover:text-gray-600">
                        <ThumbsUp className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="p-1 text-gray-400 hover:text-gray-600">
                        <ThumbsDown className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <div className="w-3 h-3 bg-primary rounded-full" />
            </div>
            <div className="bg-gray-50 rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="text-xs font-medium">
                  {currentModelInfo ? currentModelInfo.displayName : 'AI'}
                </Badge>
                <span className="text-sm text-gray-500">is typing</span>
                <div className="flex space-x-1">
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white p-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              placeholder="Ask anything... Press Enter to send, Shift+Enter for new line"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="resize-none border border-gray-300 rounded-2xl px-6 py-4 pr-24 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder-gray-500 text-gray-900"
              rows={1}
              disabled={chatMutation.isPending}
            />
            
            <div className="absolute right-3 bottom-3 flex items-center space-x-2">
              <Button 
                onClick={handleSendMessage}
                disabled={!input.trim() || chatMutation.isPending || !hasAPIKey(selectedProvider)}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-white rounded-xl"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
          
          {/* Input Footer */}
          <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <span>
                Using {currentModelInfo ? currentModelInfo.displayName : 'No Model Selected'}
              </span>
              {!hasAPIKey(selectedProvider) && (
                <>
                  <span>•</span>
                  <span className="text-red-500">API key required</span>
                </>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <kbd className="px-2 py-1 bg-gray-100 rounded text-xs">⌘ + Enter</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
