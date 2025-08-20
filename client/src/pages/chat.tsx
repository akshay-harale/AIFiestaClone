import { useState } from 'react';
import { Sidebar } from '@/components/sidebar';
import { ChatInterface } from '@/components/chat-interface';
import { APIKeyModal } from '@/components/api-key-modal';

export default function ChatPage() {
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)} />
      <ChatInterface />
      
      <APIKeyModal 
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
      />
    </div>
  );
}
