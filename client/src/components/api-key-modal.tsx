import { useState } from 'react';
import { useAPIKeyStore } from '@/stores/api-key-store';
import { providerInfo } from '@/lib/ai-providers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import type { AIProvider } from '@shared/schema';

interface APIKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function APIKeyModal({ isOpen, onClose }: APIKeyModalProps) {
  const { apiKeys, setAPIKey, hasAPIKey, testAPIKey } = useAPIKeyStore();
  const [formKeys, setFormKeys] = useState(apiKeys);
  const [testingStates, setTestingStates] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    gemini: false,
    openrouter: false,
    deepseek: false,
  });

  const handleKeyChange = (provider: AIProvider, value: string) => {
    setFormKeys(prev => ({
      ...prev,
      [provider]: value,
    }));
  };

  const handleTestConnection = async (provider: AIProvider) => {
    const key = formKeys[provider]?.trim();
    if (!key) {
      toast({
        title: "Error",
        description: "Please enter an API key first",
        variant: "destructive",
      });
      return;
    }

    setTestingStates(prev => ({ ...prev, [provider]: true }));
    
    try {
      const isValid = await testAPIKey(provider, key);
      
      if (isValid) {
        toast({
          title: "Success",
          description: `${providerInfo[provider].name} API key is valid`,
        });
      } else {
        toast({
          title: "Error", 
          description: `Invalid ${providerInfo[provider].name} API key`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(`Error testing ${provider} key:`, error);
      toast({
        title: "Error",
        description: `Failed to test ${providerInfo[provider].name} API key`,
        variant: "destructive",
      });
    } finally {
      setTestingStates(prev => ({ ...prev, [provider]: false }));
    }
  };

  const handleSave = () => {
    // Save all keys
    Object.entries(formKeys).forEach(([provider, key]) => {
      setAPIKey(provider as AIProvider, key.trim());
    });

    toast({
      title: "Success",
      description: "API keys saved successfully",
    });
    
    onClose();
  };

  const handleCancel = () => {
    // Reset form to current saved values
    setFormKeys(apiKeys);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">API Key Configuration</DialogTitle>
          <DialogDescription>
            Configure your API keys to access different AI models. Keys are stored securely in your browser.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {Object.entries(providerInfo).map(([provider, info]) => (
            <Card key={provider} className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 ${info.lightColor} rounded-lg flex items-center justify-center`}>
                    <div className={`w-4 h-4 ${info.color} rounded-full`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{info.name}</h3>
                    <p className="text-sm text-gray-500">{info.description}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">API Key</Label>
                    <Input
                      type="password"
                      placeholder={provider === 'anthropic' ? 'sk-ant-...' : provider === 'openrouter' ? 'sk-or-...' : 'sk-...'}
                      value={formKeys[provider as AIProvider]}
                      onChange={(e) => handleKeyChange(provider as AIProvider, e.target.value)}
                      className="mt-2"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {hasAPIKey(provider as AIProvider) ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-green-600">Connected</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-500">Not configured</span>
                        </>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestConnection(provider as AIProvider)}
                      disabled={testingStates[provider as AIProvider] || !formKeys[provider as AIProvider]?.trim()}
                    >
                      {testingStates[provider as AIProvider] ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        'Test Connection'
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Lock className="w-4 h-4" />
            <span>Keys are stored locally in your browser</span>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Keys
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
