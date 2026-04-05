'use client';

import React, { useState } from 'react';
import { Plus, X, FileText, FileUp, Loader2, CheckCircle2, FileIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AddResourceModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function AddResourceModal({ isOpen, onClose }: AddResourceModalProps) {
    const [type, setType] = useState<'note' | 'material'>('note');
    const [title, setTitle] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        try {
            if (type === 'note') {
                const res = await fetch('/api/notes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title }),
                });
                
                const data = await res.json();
                if (res.ok) {
                    setIsSuccess(true);
                    setTimeout(() => {
                        onClose();
                        router.push(`/notes/${data.slug}`);
                        router.refresh();
                        setIsSuccess(false);
                        setTitle('');
                    }, 1500);
                } else {
                    setError(data.error || "Failed to create note");
                }
            } else {
                if (!file) {
                    setError("Please select a file first");
                    setIsLoading(false);
                    return;
                }
                const formData = new FormData();
                formData.append('file', file);
                
                const res = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData,
                });
                
                const data = await res.json();
                if (res.ok) {
                    setIsSuccess(true);
                    setTimeout(() => {
                        onClose();
                        router.refresh();
                        setIsSuccess(false);
                        setFile(null);
                    }, 1500);
                } else {
                    setError(data.error || "Failed to upload file");
                }
            }
        } catch (err: any) {
            setError("Connection Error: Is the server still running?");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={onClose}
            />
            
            {/* Modal Content */}
            <div className="relative w-full max-w-md bg-[#0d0d0d] border border-white/5 shadow-2xl rounded-3xl p-8 animate-in zoom-in-95 duration-300">
                <button 
                    onClick={onClose}
                    className="absolute top-6 right-6 text-zinc-600 hover:text-zinc-300 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
                
                <h2 className="text-2xl font-black text-zinc-100 mb-8 tracking-tight">Add Resource</h2>
                
                {isSuccess ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center animate-in zoom-in duration-500">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4 border border-emerald-500/20">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-zinc-100">Successfully Added!</h3>
                        <p className="text-sm text-zinc-500">Updating your Library...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Type Toggle */}
                        <div className="flex p-1 bg-[#151515] rounded-xl">
                            <button
                                type="button"
                                onClick={() => setType('note')}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-lg transition-all",
                                    type === 'note' ? "bg-indigo-500 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
                                )}
                            >
                                <FileText className="w-4 h-4" />
                                New Note
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('material')}
                                className={cn(
                                    "flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold rounded-lg transition-all",
                                    type === 'material' ? "bg-indigo-500 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
                                )}
                            >
                                <FileUp className="w-4 h-4" />
                                Upload File
                            </button>
                        </div>
                        
                        {type === 'note' ? (
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 pl-1">Note Title</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Chapter 1: Biology Basics..."
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full bg-[#151515] border border-white/[0.03] rounded-2xl p-4 text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all font-medium"
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <label className="text-[10px] uppercase font-black tracking-widest text-zinc-600 pl-1">Select File (PDF, PPTX, MP4)</label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        required
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="w-full bg-[#151515] border border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 group-hover:border-indigo-500/30 transition-all">
                                        <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-600">
                                            {file ? <FileIcon className="w-6 h-6 text-indigo-400" /> : <FileUp className="w-6 h-6" />}
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-bold text-zinc-200">
                                                {file ? file.name : "Click or drag to upload"}
                                            </p>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                {file ? `${(file.size / (1024*1024)).toFixed(2)} MB` : "Files up to 10MB"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <button
                            type="submit"
                            disabled={isLoading || (!title && type === 'note') || (!file && type === 'material')}
                            className="w-full bg-zinc-100 hover:bg-white text-black font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-95"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {type === 'note' ? 'Create Note' : 'Add to Library'}
                                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                                </>
                            )}
                        </button>

                        {error && (
                            <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs text-center animate-in slide-in-from-top-2 duration-300">
                                {error}
                            </div>
                        )}
                    </form>
                )}
            </div>
        </div>
    );
}
