import { getNoteBySlug, getAllNotes } from '@/lib/markdown';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { notFound } from 'next/navigation';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { EditTitle } from '@/components/EditTitle';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export default async function NotePage({ params }: PageProps) {
    const { slug } = await params;
    const note = getNoteBySlug(slug);

    if (!note) {
        notFound();
    }

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Back Button for mobile */}
            <Link href="/" className="lg:hidden flex items-center gap-2 text-sm text-zinc-500 hover:text-indigo-400 transition-colors mb-8">
                <ArrowLeft className="w-4 h-4" />
                Back to Library
            </Link>

            {/* Header */}
            <header className="mb-12 border-b border-[#1a1a1a] pb-12">
                <div className="flex items-center gap-2 mb-4">
                    <div className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                        Note
                    </div>
                </div>
                <EditTitle initialTitle={note.metadata.title} slug={slug} />
                <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-500 font-medium">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-zinc-700" />
                        {note.metadata.date || 'No Date'}
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-zinc-700" />
                        {Math.ceil(note.content.split(' ').length / 200)} min read
                    </div>
                </div>
            </header>

            {/* Layout Container */}
            <div className="relative">
                <MarkdownRenderer content={note.content} />
            </div>

            {/* Footer */}
            <footer className="mt-20 pt-8 border-t border-[#1a1a1a] flex flex-col md:flex-row items-center justify-between gap-6 opacity-40 hover:opacity-100 transition-opacity">
                <div className="text-xs text-zinc-600 font-medium tracking-tight">
                    &copy; 2026 Lumen Study System. Built for high performance.
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-600">Sync Active</span>
                </div>
            </footer>
        </div>
    );
}
