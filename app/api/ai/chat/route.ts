import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

function getAllNotesContent(): string {
    const contentDir = path.join(process.cwd(), 'content');
    if (!fs.existsSync(contentDir)) return '';

    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
    let allContent = '';

    for (const file of files) {
        const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
        const { data, content } = matter(raw);
        allContent += `\n\n--- NOTE: "${data.title || file}" ---\n${content}`;
    }

    return allContent.slice(0, 25000);
}

export async function POST(request: Request) {
    try {
        const { message, history } = await request.json();

        if (!message) {
            return NextResponse.json({ error: 'No message provided' }, { status: 400 });
        }

        const notesContext = getAllNotesContent();

        const systemPrompt = `You are Lumen AI, a brilliant study assistant embedded in a personal wiki called "Lumen".
You have access to ALL of the user's notes below. Answer questions using ONLY the information from these notes when possible.
If the answer isn't in the notes, say so honestly and offer general knowledge instead.
Always be concise, clear, and helpful. Use markdown formatting.
When referencing a note, mention its title in **bold**.

--- USER'S NOTES START ---
${notesContext}
--- USER'S NOTES END ---`;

        const messages: any[] = [
            { role: 'system', content: systemPrompt },
        ];

        // Add conversation history (last 10 messages)
        if (history && Array.isArray(history)) {
            for (const msg of history.slice(-10)) {
                messages.push({ role: msg.role, content: msg.content });
            }
        }

        messages.push({ role: 'user', content: message });

        const response = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages,
            temperature: 0.4,
            max_tokens: 2000,
        });

        const reply = response.choices[0].message.content || '';

        return NextResponse.json({ reply });
    } catch (error: any) {
        console.error('Chat API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
