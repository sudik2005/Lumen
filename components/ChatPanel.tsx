'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Loader2, Brain, Sparkles, User, Maximize2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export function ChatPanel() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Resizing state
    const [panelWidth, setPanelWidth] = useState(420);
    const [panelHeight, setPanelHeight] = useState(600);
    const [isResizing, setIsResizing] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const startResizing = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizing(true);
    }, []);

    const resize = useCallback((e: MouseEvent) => {
        if (isResizing) {
            // Panel is anchored bottom-24 right-6 (96px bottom, 24px right)
            const newWidth = window.innerWidth - e.clientX - 24;
            const newHeight = window.innerHeight - e.clientY - 96;
            setPanelWidth(Math.max(320, Math.min(800, newWidth)));
            setPanelHeight(Math.max(400, Math.min(900, newHeight)));
        }
    }, [isResizing]);

    const stopResizing = useCallback(() => {
        setIsResizing(false);
    }, []);

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', resize);
            window.addEventListener('mouseup', stopResizing);
        }
        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
        };
    }, [isResizing, resize, stopResizing]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (isOpen) inputRef.current?.focus();
    }, [isOpen]);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            const res = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage, history: messages }),
            });

            const data = await res.json();

            if (res.ok) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ Error: ${data.error}` }]);
            }
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Connection failed. Is the server running?' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-2xl group",
                    isOpen
                        ? "bg-zinc-800 hover:bg-zinc-700 rotate-0"
                        : "bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)]"
                )}
            >
                {isOpen ? (
                    <X className="w-5 h-5 text-zinc-400" />
                ) : (
                    <MessageCircle className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                )}
            </button>

            {/* Chat Panel */}
            <div 
                className={cn(
                    "fixed bottom-24 right-6 z-50 bg-[#0a0a0a] border border-white/[0.06] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden transition-[opacity,transform] duration-500",
                    isOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none",
                    isResizing && "transition-none"
                )}
                style={{ width: panelWidth, height: panelHeight }}
            >
                {/* Drag Handle Top Left */}
                <div 
                    className="absolute top-0 left-0 w-6 h-6 cursor-nwse-resize z-50 group/handle flex items-center justify-center bg-transparent"
                    onMouseDown={startResizing}
                >
                    <div className="w-2 h-2 rounded-full bg-indigo-500/0 group-hover/handle:bg-indigo-500/50 transition-colors pointer-events-none" />
                </div>

                {/* Header */}
                <div className="flex items-center gap-3 p-5 border-b border-white/[0.04] bg-[#0d0d0d]">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.3)]">
                        <Brain className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-zinc-100">Lumen AI</h3>
                        <p className="text-[10px] text-zinc-600 font-medium uppercase tracking-widest">Chat with your notes</p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">Online</span>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center gap-4 opacity-60">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                                <Sparkles className="w-8 h-8 text-indigo-400" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-zinc-300 mb-1">Ask me anything</p>
                                <p className="text-xs text-zinc-600 max-w-[250px]">
                                    I have access to all your notes. Try: &quot;Summarize my Biology notes&quot;
                                </p>
                            </div>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div key={i} className={cn("flex gap-3", msg.role === 'user' ? "justify-end" : "justify-start")}>
                            {msg.role === 'assistant' && (
                                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0 mt-1">
                                    <Brain className="w-4 h-4 text-indigo-400" />
                                </div>
                            )}
                            <div className={cn(
                                "max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed",
                                msg.role === 'user'
                                    ? "bg-indigo-600 text-white rounded-br-md"
                                    : "bg-[#151515] text-zinc-300 border border-white/[0.04] rounded-bl-md"
                            )}>
                                {msg.role === 'assistant' ? (
                                    <div className="prose prose-invert prose-sm prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0 max-w-none">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                                    </div>
                                ) : (
                                    msg.content
                                )}
                            </div>
                            {msg.role === 'user' && (
                                <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-1">
                                    <User className="w-4 h-4 text-zinc-500" />
                                </div>
                            )}
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex gap-3">
                            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                                <Brain className="w-4 h-4 text-indigo-400 animate-pulse" />
                            </div>
                            <div className="bg-[#151515] border border-white/[0.04] rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2">
                                <div className="flex gap-1">
                                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-white/[0.04] bg-[#0d0d0d]">
                    <form
                        onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                        className="flex items-center gap-2"
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your notes..."
                            className="flex-1 bg-[#151515] border border-white/[0.04] rounded-xl px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 flex items-center justify-center text-white transition-all active:scale-90"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
