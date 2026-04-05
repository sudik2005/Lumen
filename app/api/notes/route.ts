import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
    try {
        const { title } = await request.json();
        const slug = title
            .toLowerCase()
            .replace(/ /g, '-')
            .replace(/[^\w-]+/g, '');

        const fileName = `${slug}.md`;
        const filePath = path.join(process.cwd(), 'content', fileName);

        // Check if file already exists
        if (fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'File already exists' }, { status: 400 });
        }

        const content = `---\ntitle: "${title}"\ndate: "${new Date().toISOString().split('T')[0]}"\n---\n\n# ${title}\n\nStart writing your notes here...`;
        
        fs.writeFileSync(filePath, content);

        return NextResponse.json({ success: true, slug });
    } catch (error) {
        console.error('Error creating note:', error);
        return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
    }
}
