'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Sparkle, BrainCircuit, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlashcardProps {
    content: string;
}

export function Flashcard({ content }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    // Split content by "Answer:" or "---" to separate front and back
    // We try to be smart about finding the divider
    let question = content.trim();
    let answer = "";

    const dividers = ["\n---\n", "**Answer:**", "Answer:", "---"];
    for (const divider of dividers) {
        if (content.includes(divider)) {
            const parts = content.split(divider);
            question = parts[0].trim();
            answer = parts[1].trim();
            break;
        }
    }

    if (!answer) {
        // Fallback: If no divider, maybe it's just one side or use a newline
        const lines = content.trim().split('\n');
        if (lines.length > 1) {
            question = lines[0];
            answer = lines.slice(1).join('\n');
        } else {
            answer = "Click to zoom";
        }
    }

    return (
        <div 
            className="group w-full max-w-2xl mx-auto my-12 perspective-1000 cursor-pointer h-64"
            onClick={() => setIsFlipped(!isFlipped)}
        >
            <div 
                className={cn(
                    "relative w-full h-full transition-all duration-700 preserve-3d shadow-2xl rounded-3xl",
                    isFlipped && "rotate-y-180"
                )}
            >
                {/* Front: Question */}
                <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-10 bg-[#111] border border-white/5 rounded-3xl group-hover:border-indigo-500/30 transition-colors overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
                    <div className="text-zinc-600 mb-6 group-hover:text-indigo-400/60 transition-colors">
                        <BrainCircuit className="w-10 h-10" />
                    </div>
                    <div className="text-center prose prose-invert prose-p:text-xl prose-p:font-bold prose-p:tracking-tight prose-p:text-zinc-100">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{question}</ReactMarkdown>
                    </div>
                    <div className="absolute bottom-6 flex items-center gap-2 text-[10px] text-zinc-600 uppercase tracking-[0.2em] font-black">
                        <Sparkle className="w-3 h-3 text-indigo-500" />
                        Tap to reveal
                    </div>
                </div>

                {/* Back: Answer */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 flex flex-col items-center justify-center p-10 bg-[#070707] border border-emerald-500/20 rounded-3xl group-hover:border-emerald-500/40 transition-colors overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
                    <div className="text-emerald-500/40 mb-6">
                        <Sparkle className="w-10 h-10" />
                    </div>
                    <div className="text-center prose prose-invert prose-p:text-lg prose-p:font-medium prose-p:text-zinc-300">
                         <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
                    </div>
                    <div className="absolute bottom-6 flex items-center gap-2 text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-black">
                        <RefreshCw className="w-3 h-3 text-zinc-600" />
                        Re-flip
                    </div>
                </div>
            </div>
        </div>
    );
}
