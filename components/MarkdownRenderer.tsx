'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Flashcard } from './Flashcard';
import { cn } from '@/lib/utils';

interface MarkdownRendererProps {
    content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
    // Custom processor for :::card flashcard syntax
    // This is a simple logic to split the content based on :::card blocks
    const parts = content.split(/:::card\n|:::card\r\n|:::/);
    const isFlashcard = (index: number) => {
        // Since we split by :::card and :::, every second "part" (odd index)
        // should be a flashcard content
        return index % 2 === 1;
    };

    return (
        <article className="prose prose-invert prose-zinc max-w-none w-full mb-20 leading-relaxed font-normal selection:bg-indigo-500/30 selection:text-indigo-200">
            {parts.map((part, index) => {
                if (isFlashcard(index)) {
                   return <Flashcard key={index} content={part} />;
                }
                
                return (
                    <ReactMarkdown 
                        key={index} 
                        remarkPlugins={[remarkGfm]}
                        components={{
                            h1: ({ node, ...props }) => (
                                <h1 {...props} className="text-4xl font-extrabold tracking-tight mb-8 text-zinc-100 bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent" />
                            ),
                            h2: ({ node, ...props }) => (
                                <h2 {...props} className="text-2xl font-bold tracking-tight mb-4 mt-12 text-zinc-200" />
                            ),
                            p: ({ node, ...props }) => (
                                <p {...props} className="text-zinc-400 mb-6 leading-relaxed" />
                            ),
                            ul: ({ node, ...props }) => (
                                <ul {...props} className="list-disc list-inside space-y-2 mb-6 text-zinc-400" />
                            ),
                            li: ({ node, ...props }) => (
                                <li {...props} className="text-zinc-400" />
                            ),
                            strong: ({ node, ...props }) => (
                                <strong {...props} className="font-semibold text-zinc-200 hover:text-indigo-400 transition-colors" />
                            ),
                            code: ({ node, ...props }) => (
                                <code {...props} className="bg-[#1a1a1a] px-1.5 py-0.5 rounded text-sm text-indigo-400 font-mono" />
                            ),
                            blockquote: ({ node, ...props }) => (
                                <blockquote {...props} className="border-l-2 border-indigo-500/40 pl-6 my-8 italic text-zinc-500 quote" />
                            ),
                        }}
                    >
                        {part}
                    </ReactMarkdown>
                );
            })}
        </article>
    );
}
