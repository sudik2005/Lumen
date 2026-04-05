import Link from 'next/link';
import { getAllNotes } from '@/lib/markdown';
import { Brain, Sparkles, BookOpen, Clock, ChevronRight, FileCode2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function Home() {
  const notes = getAllNotes();
  const recentNotes = notes.slice(0, 3); // Just show top 3 for dashboard-like feel

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <header className="mb-20">
        <div className="flex items-center gap-3 mb-6">
          <div className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">
            System Online
          </div>
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-5 h-5 rounded-full border-2 border-[#050505] bg-zinc-800" />
            ))}
          </div>
        </div>
        
        <h1 className="text-6xl md:text-7xl font-black text-zinc-100 tracking-tighter leading-none mb-4 group inline-flex items-center gap-4">
          Lumen <Brain className="w-12 h-12 text-indigo-500 animate-pulse group-hover:scale-110 transition-transform" />
        </h1>
        <p className="text-xl text-zinc-500 max-w-2xl font-medium tracking-tight leading-relaxed selection:bg-indigo-500/20">
          Your minimalist high-performance Second Brain. Organize, study, and remember everything that matters. Built with speed in mind.
        </p>
      </header>

      {/* Quick Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border border-white/5 group hover:border-indigo-500/20 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6 text-indigo-400 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-100 mb-2">Knowledge Base</h2>
          <p className="text-zinc-500 text-sm font-medium mb-6">Access all your interconnected notes and research papers instantly.</p>
          <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-bold uppercase tracking-widest cursor-pointer hover:gap-3 transition-all">
            Browse All <ChevronRight className="w-4 h-4" />
          </div>
        </div>
        
        <div className="p-8 rounded-3xl bg-gradient-to-br from-[#111] to-[#0a0a0a] border border-white/5 group hover:border-emerald-500/20 transition-all">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 text-emerald-400 group-hover:scale-110 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-100 mb-2">Study Mode</h2>
          <p className="text-zinc-500 text-sm font-medium mb-6">Interactive flashcards generated from your Markdown notes.</p>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold uppercase tracking-widest cursor-pointer hover:gap-3 transition-all">
            Review Cards <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <section className="mt-12">
        <div className="flex items-center justify-between mb-8 border-b border-[#1a1a1a] pb-4">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-500">
            Recent Flashcards
          </h3>
          <span className="text-[10px] uppercase font-bold text-indigo-500 cursor-pointer hover:text-indigo-300">View All activity</span>
        </div>

        <div className="space-y-4 max-w-2xl">
          {recentNotes.map((note) => (
            <Link 
              key={note.slug} 
              href={`/notes/${note.slug}`} 
              className="flex items-center gap-4 p-5 rounded-2xl border border-white/[0.03] bg-[#0d0d0d] hover:bg-[#111] hover:border-white/10 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 group-hover:text-zinc-200 transition-colors">
                <FileCode2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-200 font-semibold text-[15px]">{note.title}</h4>
                <div className="flex items-center gap-4 text-xs text-zinc-600 mt-0.5">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3" /> {note.date || 'Today'}
                  </span>
                  <div className="w-1 h-1 rounded-full bg-zinc-800" />
                  <span>Draft</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-400 group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </section>

      {/* Modern Decoration */}
      <div className="fixed bottom-20 right-20 pointer-events-none opacity-20">
        <div className="w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[100px]" />
      </div>
    </div>
  );
}
