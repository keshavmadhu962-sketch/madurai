'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { civicAssistant } from '@/ai/flows/ai-civic-assistant';
import { 
  Loader2, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  AlertCircle, 
  Recycle, 
  Store, 
  Music, 
  ChevronDown, 
  Copy, 
  Check, 
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocation } from '@/hooks/use-location';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/language-context';

type Message = {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  isTyping?: boolean;
};

const SUGGESTED_ACTIONS = [
  { label: 'I want to clean', icon: AlertCircle, color: 'text-red-500' },
  { label: 'How to sort waste?', icon: Recycle, color: 'text-green-500' },
  { label: 'Poo-Chakram help', icon: Store, color: 'text-amber-500' },
  { label: 'About Kadhai Solli', icon: Music, color: 'text-blue-500' },
];

function AssistantContent() {
  const location = useLocation();
  const { user } = useUser();
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const queryParam = searchParams.get('query');

  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isAtBottom, setIsAtBottom] = React.useState(true);
  const [showScrollButton, setShowScrollButton] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Persistence: Load from localStorage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem('civic_ai_history');
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse chat history', e);
      }
    } else {
      setMessages([{ 
        id: 'initial',
        role: 'model', 
        content: t('bot_initial'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  }, []);

  // Handle Query Parameter Trigger
  React.useEffect(() => {
    if (queryParam && messages.length <= 1 && !isLoading) {
      handleSendMessage(queryParam);
    }
  }, [queryParam, isLoading]);

  // Persistence: Save to localStorage on change
  React.useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('civic_ai_history', JSON.stringify(messages));
    }
  }, [messages]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 100;
    setIsAtBottom(isBottom);
    setShowScrollButton(!isBottom);
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const viewport = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]');
    if (viewport) {
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior
      });
    }
  };

  React.useEffect(() => {
    if (isAtBottom) {
      scrollToBottom('auto');
    }
  }, [messages]);

  const simulateTyping = async (fullText: string, messageId: string) => {
    const words = fullText.split(' ');
    let currentContent = '';
    
    for (let i = 0; i < words.length; i++) {
      currentContent += (i === 0 ? '' : ' ') + words[i];
      setMessages(prev => 
        prev.map(m => m.id === messageId ? { ...m, content: currentContent } : m)
      );
      if (isAtBottom) scrollToBottom('auto');
      await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 15));
    }
    
    setMessages(prev => 
      prev.map(m => m.id === messageId ? { ...m, isTyping: false } : m)
    );
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = textToSend || input.trim();
    if (!messageContent || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setInput('');
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setIsAtBottom(true);
    scrollToBottom();

    try {
      // PREDEFINED EDUCATIONAL INTERCEPT (LOCALIZED)
      const triggerWords = [
        "rinsing plastics",
        "பிளாஸ்டிக் கழுவுவது",
        "प्लास्टिक को धोने"
      ];

      if (triggerWords.some(word => messageContent.toLowerCase().includes(word.toLowerCase()))) {
        const aiMsgId = (Date.now() + 1).toString();
        const aiMsg: Message = {
          id: aiMsgId,
          role: 'model',
          content: '', 
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isTyping: true
        };

        setMessages(prev => [...prev, aiMsg]);
        const educationalResponse = t('bot_plastic_response');
        await simulateTyping(educationalResponse, aiMsgId);
        setIsLoading(false);
        return;
      }

      const response = await civicAssistant({
        message: messageContent,
        history: messages.map(m => ({
          role: m.role === 'model' ? 'model' : 'user',
          content: m.content
        })),
        userContext: {
          isInsideZone: location.status === 'INSIDE_ZONE',
          wardNumber: location.wardNumber,
          areaName: location.areaName,
        },
        userProfile: {
          displayName: user?.isAnonymous ? "Anonymous Citizen" : (user?.displayName || "Citizen"),
          greenPoints: 1240,
          reputationScore: 84,
          wardId: location.wardNumber || "12",
        }
      });

      const aiMsgId = (Date.now() + 1).toString();
      const aiMsg: Message = {
        id: aiMsgId,
        role: 'model',
        content: '', 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isTyping: true
      };

      setMessages(prev => [...prev, aiMsg]);
      await simulateTyping(response.response, aiMsgId);

    } catch (error) {
      setMessages(prev => [...prev, { 
        id: 'error-' + Date.now(),
        role: 'model', 
        content: t('bot_error'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem('civic_ai_history');
    setMessages([{ 
      id: 'initial',
      role: 'model', 
      content: t('bot_initial'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    toast({ title: 'Chat Cleared', description: 'Your conversation history has been reset.' });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col gap-6 relative">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-xl shadow-lg">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-headline text-primary tracking-tight">{t('nav_assistant')}</h1>
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Memory-Aware Smart City Intel</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" onClick={clearHistory} className="text-muted-foreground hover:text-red-500 transition-colors">
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <Card className="flex-1 flex flex-col overflow-hidden border-none shadow-2xl bg-white/80 backdrop-blur-sm relative">
        <CardHeader className="border-b bg-secondary/30 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <CardTitle className="text-xs font-headline uppercase tracking-wider text-primary/70">Context-Aware Session</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Live Memory Active</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0 flex flex-col overflow-hidden relative">
          <ScrollArea 
            className="flex-1 p-6" 
            onScrollCapture={handleScroll}
            ref={scrollRef}
          >
            <div className="space-y-6 pb-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex gap-3 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300 group",
                    m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border mt-1",
                    m.role === 'user' ? "bg-accent border-accent/20 text-white" : "bg-primary border-primary/20 text-white"
                  )}>
                    {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className="space-y-1">
                    <div className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative",
                      m.role === 'user' 
                        ? "bg-accent text-white rounded-tr-none" 
                        : "bg-white text-primary rounded-tl-none border border-primary/5"
                    )}>
                      <div className="whitespace-pre-wrap">{m.content}</div>
                      {m.role === 'model' && !m.isTyping && (
                        <button 
                          onClick={() => copyToClipboard(m.content, m.id)}
                          className="absolute -right-8 top-0 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
                        >
                          {copiedId === m.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </button>
                      )}
                    </div>
                    <p className={cn(
                      "text-[9px] opacity-0 group-hover:opacity-100 transition-opacity uppercase font-bold tracking-tighter text-muted-foreground",
                      m.role === 'user' ? "text-right" : "text-left"
                    )}>
                      {m.timestamp}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && !messages.some(m => m.isTyping) && (
                <div className="flex gap-3 mr-auto items-center animate-in fade-in duration-300">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-primary/5 shadow-sm">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {showScrollButton && (
            <Button
              size="icon"
              className="absolute bottom-4 right-6 rounded-full shadow-xl bg-white border border-primary/10 text-primary hover:bg-secondary z-10 animate-in zoom-in duration-200"
              onClick={() => scrollToBottom()}
            >
              <ChevronDown className="h-5 w-5" />
            </Button>
          )}

          <div className="p-4 border-t bg-secondary/10 space-y-4">
            {messages.length < 5 && !isLoading && (
              <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {SUGGESTED_ACTIONS.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    size="sm"
                    className="h-8 text-[10px] font-bold uppercase tracking-tight bg-white hover:bg-accent hover:text-white transition-all rounded-full group border-primary/10 shadow-sm"
                    onClick={() => handleSendMessage(action.label)}
                  >
                    <action.icon className={cn("mr-1.5 h-3 w-3 transition-colors group-hover:text-white", action.color)} />
                    {action.label}
                  </Button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                placeholder="Ask CivicAI about Clean Madurai..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                className="flex-1 border-primary/10 bg-white focus-visible:ring-primary h-12 rounded-xl shadow-inner text-sm"
              />
              <Button 
                type="submit" 
                size="icon" 
                className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-xl transition-all active:scale-95"
                disabled={isLoading || !input.trim()}
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <React.Suspense fallback={<div className="p-8 flex items-center justify-center h-screen"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <AssistantContent />
    </React.Suspense>
  );
}
