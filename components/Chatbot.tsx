'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const Chatbot: React.FC = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', text: 'Hello! I am the concierge for Another Level. How can I assist you with your journey today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get page context based on current pathname
  const getPageContext = (): string => {
    if (pathname.includes('/events/')) {
      return 'The user is viewing an event page. You can help them with event details, registration, pricing, and logistics.';
    }
    if (pathname.includes('/vision')) {
      return 'The user is viewing the vision page. You can discuss the company\'s mission and values.';
    }
    if (pathname.includes('/about')) {
      return 'The user is viewing the about page. You can provide information about the team and company.';
    }
    if (pathname.includes('/contact')) {
      return 'The user is on the contact page. You can help with inquiries and contact information.';
    }
    if (pathname.includes('/services')) {
      return 'The user is viewing services. You can help with service bookings, pricing, and details.';
    }
    return 'The user is on the homepage. You can help with general information about events, services, and the company.';
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
        const pageContext = getPageContext();
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              messages: [...messages, userMsg],
              context: pageContext 
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            if (response.status === 429) {
              throw new Error(errorData.error || 'Too many requests. Please wait a moment.');
            }
            throw new Error('Chat failed');
        }

        const data = await response.json();
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            text: data.text
        }]);
    } catch (error: any) {
        console.error(error);
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            text: error.message || "I'm having a brief meditative pause (connection error). Please try again."
        }]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-[100] p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${isOpen ? 'bg-red-500 rotate-90' : 'bg-brand-accent animate-pulse-slow'}`}
      >
        {isOpen ? <X className="text-white" size={24} /> : <MessageCircle className="text-white" size={28} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-[100] w-[90vw] md:w-[400px] h-[500px] md:h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-[fadeIn_0.3s_ease-out]">
          
          {/* Header */}
          <div className="bg-brand-teal p-4 flex items-center gap-3 shadow-md">
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Bot className="text-white" size={20} />
            </div>
            <div>
                <h3 className="font-heading font-bold text-white text-lg">Concierge</h3>
                <p className="text-white/60 text-xs flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                    ? 'bg-brand-accent text-white rounded-tr-none' 
                    : 'bg-white text-brand-dark border border-gray-100 rounded-tl-none'
                }`}>
                   {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
               <div className="flex justify-start">
                   <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
                        <Loader2 size={14} className="animate-spin text-brand-accent" />
                        <span className="text-xs text-gray-400">Thinking...</span>
                   </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:border-brand-accent focus-within:bg-white transition-all shadow-inner">
                <input 
                    type="text" 
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-brand-dark placeholder-gray-400"
                    placeholder="Ask about events, tickets..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="p-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <Send size={16} />
                </button>
            </div>
          </div>

        </div>
      )}
    </>
  );
};

export default Chatbot;
