"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Brain, MessageSquare, X, Send, Maximize2, Minimize2 } from 'lucide-react';
import { sendChatMessage } from '@/lib/ai/actions';
import { useAI } from '@/hooks/useAI';

interface Message {
    role: 'user' | 'ai';
    content: string;
}

export function AIAssistantWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'ai', content: "Hi! I'm your AI Sales Assistant. Ask me to help text a customer, analyze stats, or find a car match." }
    ]);
    const [input, setInput] = useState('');
    const { isLoading, execute } = useAI();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSend = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

        const response = await execute(() => sendChatMessage(userMessage, { currentPath: window.location.pathname }));

        if (response) {
            setMessages(prev => [...prev, { role: 'ai', content: response }]);
        } else {
            setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I encountered an error connecting to the backend." }]);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 p-4 rounded-full bg-gradient-to-r from-[#a78bfa] to-[#8b5cf6] text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all hover:-translate-y-1 z-50 animate-pulse-glow"
            >
                <Brain size={24} />
            </button>
        );
    }

    return (
        <div className={`fixed bottom-6 right-6 z-50 flex flex-col bg-[#111117] border border-[rgba(255,255,255,0.1)] shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 ease-out ${isExpanded ? 'w-[calc(100vw-3rem)] h-[calc(100vh-3rem)] max-w-4xl max-h-[800px]' : 'w-[380px] h-[600px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-6rem)]'
            }`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#1a1a24] to-[#1e1e2a] border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#a78bfa]/20 rounded-lg text-[#a78bfa] glow-accent">
                        <Brain size={18} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-white">Sales Assistant</h3>
                        <span className="text-[10px] text-gray-400 uppercase tracking-widest">Always on</span>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                        {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                    </button>
                    <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                        <X size={16} />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[url('/grid-pattern.svg')] bg-[#0a0a0f]/90 bg-blend-overlay">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-md ${msg.role === 'user'
                                ? 'bg-primary text-white rounded-br-sm'
                                : 'bg-[#1a1a22] text-gray-200 border border-white/5 rounded-bl-sm'
                            }`}>
                            {msg.role === 'ai' && <Brain size={12} className="inline-block mr-2 mb-1 text-[#a78bfa]" />}
                            {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="max-w-[85%] p-3 rounded-2xl bg-[#1a1a22] border border-white/5 rounded-bl-sm text-sm text-[#a78bfa] flex items-center gap-2">
                            <Brain size={14} className="animate-pulse" />
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-[#1a1a24] border-t border-white/5">
                <form onSubmit={handleSend} className="relative flex items-center">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your assistant..."
                        className="w-full pl-4 pr-12 py-3 bg-[#0a0a0f] border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#a78bfa] focus:ring-1 focus:ring-[#a78bfa]/30 transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 p-2 bg-[#a78bfa] hover:bg-[#8b5cf6] disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors"
                    >
                        <Send size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
}
