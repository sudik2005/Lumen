'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Pencil, Check, X, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface EditTitleProps {
    initialTitle: string;
    slug: string;
}

export function EditTitle({ initialTitle, slug }: EditTitleProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(initialTitle);
    const [isSaving, setIsSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
        }
    }, [isEditing]);

    const handleSave = async () => {
        if (!title.trim() || title === initialTitle) {
            setIsEditing(false);
            setTitle(initialTitle); // Revert if empty
            return;
        }

        setIsSaving(true);
        try {
            const res = await fetch(`/api/notes/${slug}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: title.trim() }),
            });

            if (res.ok) {
                setIsEditing(false);
                router.refresh(); // Refresh to update sidebar and other places
            } else {
                console.error('Failed to save title');
                setTitle(initialTitle); // Revert on error
                setIsEditing(false);
            }
        } catch (error) {
            console.error(error);
            setTitle(initialTitle);
            setIsEditing(false);
        } finally {
            setIsSaving(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setTitle(initialTitle);
            setIsEditing(false);
        }
    };

    if (isEditing) {
        return (
            <div className="flex items-center gap-2 mb-8">
                <input
                    ref={inputRef}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isSaving}
                    className="flex-1 bg-[#151515] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-4xl font-black text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-sans"
                />
                <button
                    onClick={handleSave}
                    disabled={isSaving || !title.trim() || title === initialTitle}
                    className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 flex items-center justify-center transition-colors"
                >
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                </button>
                <button
                    onClick={() => {
                        setTitle(initialTitle);
                        setIsEditing(false);
                    }}
                    disabled={isSaving}
                    className="w-10 h-10 rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 disabled:opacity-50 flex items-center justify-center transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        );
    }

    return (
        <div className="group flex items-center gap-3 mb-8">
            <h1 className="text-4xl font-black text-zinc-100 tracking-tight font-sans">
                {title}
            </h1>
            <button
                onClick={() => setIsEditing(true)}
                className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                title="Edit title"
            >
                <Pencil className="w-5 h-5" />
            </button>
        </div>
    );
}
