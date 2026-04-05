import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ChatPanel } from "@/components/ChatPanel";
import { getAllNotes, getMaterials } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export const dynamic = 'force-dynamic';

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lumen | Personal Wiki",
  description: "A minimalist, high-performance second brain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const notes = getAllNotes();
  const materials = getMaterials();

  return (
    <html
      lang="en"
      className={cn(inter.variable, geistMono.variable, "h-full bg-[#050505] antialiased")}
    >
      <body className="flex h-full text-zinc-400 font-sans selection:bg-indigo-500/20 selection:text-indigo-300">
        <Sidebar notes={notes} materials={materials} />
        <main className="flex-1 h-screen overflow-y-auto bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.05),transparent_50%)]">
            <div className="max-w-4xl mx-auto px-8 py-20 min-h-full">
                {children}
            </div>
        </main>
        <ChatPanel />
      </body>
    </html>
  );
}
