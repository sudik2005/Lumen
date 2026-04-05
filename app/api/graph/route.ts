import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// Common words to exclude from keyword extraction
const STOP_WORDS = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'shall', 'can', 'need', 'dare', 'ought',
    'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from',
    'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
    'between', 'out', 'off', 'over', 'under', 'again', 'further', 'then',
    'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'each',
    'every', 'both', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
    'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'just', 'because', 'but', 'and', 'or', 'if', 'while', 'about', 'up',
    'its', 'it', 'this', 'that', 'these', 'those', 'i', 'me', 'my', 'we',
    'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'they', 'them',
    'their', 'what', 'which', 'who', 'whom', 'use', 'using', 'also', 'new',
    'one', 'two', 'like', 'make', 'get', 'see', 'know', 'take', 'come',
    'think', 'look', 'want', 'give', 'first', 'last', 'long', 'great',
    'little', 'right', 'still', 'find', 'way', 'many', 'well', 'much',
    'start', 'notes', 'note', 'writing', 'file', 'create', 'content',
]);

function extractKeywords(text: string): string[] {
    const words = text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 3 && !STOP_WORDS.has(w));

    // Count word frequency
    const freq: Record<string, number> = {};
    for (const w of words) {
        freq[w] = (freq[w] || 0) + 1;
    }

    // Return top 15 keywords by frequency
    return Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([word]) => word);
}

export async function GET() {
    try {
        const contentDir = path.join(process.cwd(), 'content');
        if (!fs.existsSync(contentDir)) {
            return NextResponse.json({ nodes: [], edges: [] });
        }

        const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));

        // Build nodes with keywords
        const nodes = files.map((file, index) => {
            const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
            const { data, content } = matter(raw);
            const keywords = extractKeywords(content);

            return {
                id: file.replace('.md', ''),
                title: data.title || file.replace('.md', ''),
                slug: file.replace('.md', ''),
                keywords,
                // Position in a circle initially
                x: 400 + Math.cos((index / files.length) * Math.PI * 2) * 200,
                y: 300 + Math.sin((index / files.length) * Math.PI * 2) * 200,
            };
        });

        // Build edges based on keyword overlap
        const edges: { source: string; target: string; weight: number; sharedKeywords: string[] }[] = [];

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const shared = nodes[i].keywords.filter(k => nodes[j].keywords.includes(k));
                if (shared.length >= 2) {
                    edges.push({
                        source: nodes[i].id,
                        target: nodes[j].id,
                        weight: shared.length,
                        sharedKeywords: shared,
                    });
                }
            }
        }

        return NextResponse.json({ nodes, edges });
    } catch (error: any) {
        console.error('Graph API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
