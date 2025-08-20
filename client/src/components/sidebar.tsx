import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useChatStore } from '@/stores/chat-store';
import { useAPIKeyStore } from '@/stores/api-key-store';
import { providerInfo } from '@/lib/ai-providers';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Settings, MessageCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import type { Conversation } from '@shared/schema';

interface SidebarProps {
  onOpenApiKeyModal: () => void;
}

export function Sidebar({ onOpenApiKeyModal }: SidebarProps) {
  const { apiKeys, hasAPIKey } = useAPIKeyStore();
  const { currentConversation, setCurrentConversation, clearCurrentChat } = useChatStore();
  const queryClient = useQueryClient();

  // Fetch conversations
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations'],
    staleTime: 0,
  });

  const handleNewChat = () => {
    clearCurrentChat();
  };

  const handleSelectConversation = async (conversation: Conversation) => {
    try {
      setCurrentConversation(conversation);
      
      // Fetch messages for this conversation
      const response = await fetch(`/api/conversations/${conversation.id}`);
      if (!response.ok) throw new Error('Failed to load conversation');
      
      const data = await response.json();
      const { setCurrentMessages } = useChatStore.getState();
      setCurrentMessages(data.messages);
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation",
        variant: "destructive",
      });
    }
  };

  const handleDeleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      await apiRequest('DELETE', `/api/conversations/${conversationId}`);
      
      // If this was the current conversation, clear it
      if (currentConversation?.id === conversationId) {
        clearCurrentChat();
      }
      
      // Invalidate and refetch conversations
      queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
      
      toast({
        title: "Success",
        description: "Conversation deleted",
      });
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast({
        title: "Error", 
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">AI Chat Hub</h1>
            <p className="text-sm text-gray-500">Multi-Model AI Assistant</p>
          </div>
        </div>
      </div>

      {/* API Keys Section */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">API Keys</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={onOpenApiKeyModal}
            className="text-primary hover:text-primary/80"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-2">
          {Object.entries(providerInfo).map(([provider, info]) => (
            <div key={provider} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div 
                  className={`w-2 h-2 rounded-full ${
                    hasAPIKey(provider as any) ? 'bg-green-500' : 'bg-gray-300'
                  }`} 
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{info.name}</p>
                  <p className="text-xs text-gray-500">
                    {hasAPIKey(provider as any) ? 'Connected' : 'Not configured'}
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onOpenApiKeyModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Recent Chats</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleNewChat}
            className="text-primary hover:text-primary/80"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-2">
          {isLoading ? (
            <div className="text-sm text-gray-500">Loading conversations...</div>
          ) : conversations.length === 0 ? (
            <div className="text-sm text-gray-500">No conversations yet</div>
          ) : (
            conversations.map((conversation) => (
              <Card 
                key={conversation.id}
                className={`cursor-pointer transition-all hover:border-primary/50 group ${
                  currentConversation?.id === conversation.id ? 'border-primary bg-primary/5' : ''
                }`}
                onClick={() => handleSelectConversation(conversation)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 line-clamp-2">
                        {conversation.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(conversation.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDeleteConversation(conversation.id, e)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Settings Footer */}
      <div className="p-4 border-t border-gray-200">
        <Button 
          variant="ghost" 
          className="w-full justify-start"
          onClick={onOpenApiKeyModal}
        >
          <Settings className="w-5 h-5 mr-3 text-gray-400" />
          <span className="text-sm text-gray-700">Settings</span>
        </Button>
      </div>
    </div>
  );
}
