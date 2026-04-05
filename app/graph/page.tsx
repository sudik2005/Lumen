import { GraphCanvas } from '@/components/GraphCanvas';
import { Brain, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function GraphPage() {
    return (
        <div className="fixed inset-0 bg-[#050505] flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04] bg-[#0a0a0a]/80 backdrop-blur-sm z-10">
                <div className="flex items-center gap-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-indigo-400 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                    </Link>
                    <div className="w-px h-6 bg-white/[0.06]" />
                    <div className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-indigo-400" />
                        <h1 className="text-lg font-bold text-zinc-100 tracking-tight">Knowledge Graph</h1>
                    </div>
                </div>
                <p className="text-xs text-zinc-600 font-medium">
                    Drag nodes · Hover for details · Double-click to open
                </p>
            </header>

            {/* Graph Canvas */}
            <div className="flex-1">
                <GraphCanvas />
            </div>
        </div>
    );
}
