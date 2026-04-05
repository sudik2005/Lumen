import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export async function PATCH(request: Request, context: { params: Promise<{ slug: string }> }) {
    try {
        const { title } = await request.json();
        
        // Wait for parsed params (Next.js 15+ requirement if params is a promise, but even for older it's safe)
        const params = await context.params;
        const slug = params.slug;

        if (!title || typeof title !== 'string') {
            return NextResponse.json({ error: 'Valid title is required' }, { status: 400 });
        }

        const fileName = `${slug}.md`;
        const filePath = path.join(process.cwd(), 'content', fileName);

        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        // Read and parse the file
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const parsed = matter(fileContent);

        // Update title in frontmatter
        parsed.data.title = title;

        // Write it back exactly as gray-matter formats it
        // Note: passing empty options here ensures it uses the standard YAML --- format.
        const newFileContent = matter.stringify(parsed.content, parsed.data);
        
        fs.writeFileSync(filePath, newFileContent);

        return NextResponse.json({ success: true, title });
    } catch (error) {
        console.error('Error updating note:', error);
        return NextResponse.json({ error: 'Failed to update note title' }, { status: 500 });
    }
}

export async function DELETE(request: Request, context: { params: Promise<{ slug: string }> }) {
    try {
        const params = await context.params;
        const slug = params.slug;

        const fileName = `${slug}.md`;
        const filePath = path.join(process.cwd(), 'content', fileName);

        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'Note not found' }, { status: 404 });
        }

        fs.unlinkSync(filePath);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting note:', error);
        return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
    }
}
