'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, FileText, Brain, Sparkles, Plus, FileUp, FolderOpen, Trash2 } from 'lucide-react';
import { NoteMetadata } from '@/lib/markdown';
import { cn } from '@/lib/utils';
import { AddResourceModal } from './AddResourceModal';

interface SidebarProps {
    notes: NoteMetadata[];
    materials: string[];
}

export function Sidebar({ notes, materials }: SidebarProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [processingFile, setProcessingFile] = useState<string | null>(null);
    const [sidebarWidth, setSidebarWidth] = useState(288); // 288px = w-72
    const [isResizing, setIsResizing] = useState(false);
    
    const pathname = usePathname();
    const router = useRouter();

    const startResizing = useCallback((mouseDownEvent: React.MouseEvent) => {
        mouseDownEvent.preventDefault();
        setIsResizing(true);
    }, []);

    const resize = useCallback((mouseMoveEvent: MouseEvent) => {
        if (isResizing) {
            // Constrain width between 200px and 600px
            const newWidth = Math.max(200, Math.min(600, mouseMoveEvent.clientX));
            setSidebarWidth(newWidth);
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

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredMaterials = materials.filter(m => 
        m.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleDeleteNote = async (slug: string) => {
        if (!window.confirm("Are you sure you want to delete this note?")) return;
        try {
            const res = await fetch(`/api/notes/${slug}`, { method: 'DELETE' });
            if (res.ok) {
                if (pathname === `/notes/${slug}`) {
                    router.push('/');
                } else {
                    router.refresh();
                }
            } else {
                alert("Failed to delete note.");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting note.");
        }
    };

    const handleDeleteMaterial = async (fileName: string) => {
        if (!window.confirm(`Are you sure you want to delete "${fileName}"?`)) return;
        try {
            const res = await fetch(`/api/materials/${fileName}`, { method: 'DELETE' });
            if (res.ok) {
                router.refresh();
            } else {
                alert("Failed to delete material.");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting material.");
        }
    };

    return (
        <>
            <aside 
                className="relative sticky top-0 h-screen bg-[#050505] border-r border-[#1a1a1a] flex flex-col shrink-0 transition-[width] duration-75"
                style={{ width: sidebarWidth }}
            >
                {/* Drag Handle */}
                <div 
                    className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-indigo-500/20 active:bg-indigo-500/40 z-50 transition-colors"
                    onMouseDown={startResizing}
                />
                
                {/* Header */}
                <div className="p-6 pb-2">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.3)] group-hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] transition-shadow">
                            <Brain className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-zinc-100">Lumen</h1>
                            <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest -mt-1">Second Brain</p>
                        </div>
                        <Sparkles className="w-3 h-3 text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                    </Link>
                </div>

                {/* Search */}
                <div className="px-4 py-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search library..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
                        />
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 pb-4 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800">
                    {/* Insights Section */}
                    <div>
                        <div className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 px-3 mb-2 flex items-center justify-between">
                            Insights
                        </div>
                        <div className="space-y-0.5">
                            <Link
                                href="/graph"
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all group",
                                    pathname === "/graph"
                                        ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                                        : "text-zinc-500 hover:text-zinc-200 hover:bg-[#0d0d0d] border border-transparent"
                                )}
                            >
                                <Brain className={cn("w-4 h-4", pathname === "/graph" ? "text-indigo-400" : "text-zinc-700 group-hover:text-zinc-500")} />
                                <span className="truncate">Knowledge Graph</span>
                            </Link>
                        </div>
                    </div>

                    {/* Notes Section */}
                    <div>
                        <div className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 px-3 mb-2 flex items-center justify-between">
                            Notes
                            <span className="text-zinc-800">[{filteredNotes.length}]</span>
                        </div>
                        <div className="space-y-0.5">
                            {filteredNotes.map((note) => {
                                const isActive = pathname === `/notes/${note.slug}`;
                                return (
                                    <div key={note.slug} className="group/item flex items-center gap-1">
                                        <Link
                                            href={`/notes/${note.slug}`}
                                            className={cn(
                                                "flex-1 flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all group",
                                                isActive 
                                                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" 
                                                    : "text-zinc-500 hover:text-zinc-200 hover:bg-[#0d0d0d] border border-transparent"
                                            )}
                                        >
                                            <FileText className={cn("w-4 h-4", isActive ? "text-indigo-400" : "text-zinc-700 group-hover:text-zinc-500")} />
                                            <span className="truncate">{note.title}</span>
                                        </Link>
                                        <button
                                            onClick={() => handleDeleteNote(note.slug)}
                                            className="opacity-0 group-hover/item:opacity-100 p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0"
                                            title="Delete Note"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Materials Section */}
                    {materials.length > 0 && (
                        <div>
                            <div className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 px-3 mb-2 flex items-center justify-between">
                                Materials
                                <span className="text-zinc-800">[{filteredMaterials.length}]</span>
                            </div>
                            <div className="space-y-0.5">
        {filteredMaterials.map((file) => (
                                    <div key={file} className="group/item flex items-center gap-1">
                                        <a
                                            href={`/materials/${file}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-zinc-500 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all group border border-transparent"
                                        >
                                            <FileUp className="w-4 h-4 text-zinc-700 group-hover:text-emerald-500/60" />
                                            <span className="truncate">{file}</span>
                                        </a>

                                        {/* AI Process Button */}
                                        <button 
                                            onClick={async () => {
                                                if (processingFile) return;
                                                setProcessingFile(file);
                                                try {
                                                    const res = await fetch('/api/ai/process', {
                                                        method: 'POST',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ fileName: file }),
                                                    });
                                                    
                                                    const data = await res.json();
                                                    
                                                    if (res.ok) {
                                                        router.push(`/notes/${data.slug}`);
                                                        router.refresh();
                                                    } else {
                                                        alert(`AI Error: ${data.error}\n\nHint: Check your .env.local file or try a different file!`);
                                                    }
                                                } catch (err: any) {
                                                    alert("Network error. Is the server still running?");
                                                } finally {
                                                    setProcessingFile(null);
                                                }
                                            }}
                                            disabled={!!processingFile}
                                            className={cn(
                                                "p-2 rounded-lg text-zinc-700 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all opacity-0 group-hover/item:opacity-100 shrink-0",
                                                processingFile === file && "opacity-100 animate-pulse text-indigo-400"
                                            )}
                                            title="Generate AI Notes & Cards"
                                        >
                                            <Sparkles className="w-4 h-4" />
                                        </button>

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDeleteMaterial(file)}
                                            className="opacity-0 group-hover/item:opacity-100 p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0"
                                            title="Delete Material"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </nav>

                {/* Add Resource Button */}
                <div className="p-4 border-t border-[#1a1a1a] bg-[#080808]">
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-zinc-100 hover:bg-white text-black rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                    >
                        <Plus className="w-4 h-4" />
                        Add Resource
                    </button>
                </div>
            </aside>

            <AddResourceModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
            />
        </>
    );
}
