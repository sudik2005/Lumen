import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import Groq from 'groq-sdk';
import { extractText, getDocumentProxy } from 'unpdf';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Groq (Fallback)
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || '' });

// Initialize Gemini (Primary)
let genAI: any = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

const SYSTEM_PROMPT = `You are a professional tutor. Summarize the provided document/media into a clear, structured study note.
You MUST extract 3-5 key concepts and present them as interactive flashcards using the following EXACT syntax:

:::card
**Question:** Your question here
**Answer:** Your answer here
:::

Use clear, beautiful Markdown for the rest of the note with proper headings and bullet points.`;

export async function POST(request: Request) {
    try {
        const { fileName } = await request.json();
        const filePath = path.join(process.cwd(), 'public', 'materials', fileName);

        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'File not found. Please re-upload.' }, { status: 404 });
        }

        const fileContent = fs.readFileSync(filePath);
        const extension = path.extname(fileName).toLowerCase();

        let aiResponse = "";
        let modelUsed = "";
        let textContent = "";

        // STEP 1: Extract text based on file type
        if (extension === '.pdf') {
            try {
                const pdf = await getDocumentProxy(new Uint8Array(fileContent));
                const { text } = await extractText(pdf, { mergePages: true });
                textContent = text;
            } catch (err: any) {
                return NextResponse.json({ error: `PDF extraction failed: ${err.message}` }, { status: 500 });
            }
        } else if (['.txt', '.md', '.csv', '.json'].includes(extension)) {
            textContent = fileContent.toString('utf-8');
        } else if (['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) {
            // IMAGE: Use Gemini 2.5 Flash for Vision
            if (genAI) {
                try {
                    modelUsed = "Gemini 2.5 Flash (Vision)";
                    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                    
                    let mimeType = `image/${extension.replace('.', '')}`;
                    if (mimeType === 'image/jpg') mimeType = 'image/jpeg';

                    const result = await model.generateContent([
                        SYSTEM_PROMPT,
                        "Analyze this image and create study notes with flashcards.",
                        {
                            inlineData: {
                                data: fileContent.toString('base64'),
                                mimeType: mimeType
                            }
                        }
                    ]);
                    aiResponse = result.response.text();
                } catch (err: any) {
                    console.error("Gemini vision failed:", err);
                    return NextResponse.json({ error: `Vision processing failed: ${err.message}` }, { status: 500 });
                }
            } else {
                return NextResponse.json({ error: `Gemini API key is required for image processing.` }, { status: 400 });
            }
        } else {
            textContent = fileContent.toString('utf-8').slice(0, 30000);
        }

        // STEP 2: If we have text (non-image), send to Gemini (Primary) or Groq (Fallback)
        if (!aiResponse && textContent) {
            
            // Try Gemini First
            if (genAI) {
                try {
                    modelUsed = "Gemini 2.5 Flash";
                    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                    const result = await model.generateContent([
                        SYSTEM_PROMPT,
                        `Here is the content of "${fileName}":\n\n${textContent.slice(0, 100000)}` 
                    ]);
                    aiResponse = result.response.text();
                } catch (err) {
                    console.error("Gemini failed, falling back to Groq:", err);
                }
            }

            // Fallback to Groq if Gemini failed or isn't available
            if (!aiResponse) {
                try {
                    modelUsed = "Llama 3.3 70B (Groq Fallback)";
                    const response = await groq.chat.completions.create({
                        model: "llama-3.3-70b-versatile",
                        messages: [
                            { role: "system", content: SYSTEM_PROMPT },
                            { role: "user", content: `Here is the content of "${fileName}":\n\n${textContent.slice(0, 30000)}` },
                        ],
                    });
                    aiResponse = response.choices[0].message.content || "";
                } catch (err: any) {
                    return NextResponse.json({ error: `AI processing failed: ${err.message}` }, { status: 500 });
                }
            }
        }

        if (!aiResponse) {
            return NextResponse.json({ error: 'Could not extract content from this file type.' }, { status: 400 });
        }

        // STEP 3: Save as a new note
        const baseName = fileName.split('.')[0].replace(/_/g, ' ');
        const outputTitle = `Study Guide: ${baseName}`;
        const slug = baseName.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + `-${Date.now().toString().slice(-4)}`;
        const outputFilePath = path.join(process.cwd(), 'content', `${slug}.md`);

        const noteContent = `---
title: "${outputTitle}"
date: "${new Date().toISOString().split('T')[0]}"
excerpt: "AI-generated study guide from ${fileName}"
model: "${modelUsed}"
---

# ${outputTitle}

> 🤖 Generated via **${modelUsed}**

${aiResponse}
`;

        fs.writeFileSync(outputFilePath, noteContent);
        return NextResponse.json({ success: true, slug });

    } catch (error: any) {
        console.error('AI Orchestrator Error:', error);
        return NextResponse.json({ error: `System Error: ${error.message}` }, { status: 500 });
    }
}
