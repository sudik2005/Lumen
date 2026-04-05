import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        
        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // We ensure the folder exists relative to the current working directory
        const publicDir = path.join(process.cwd(), 'public');
        const materialsDir = path.join(publicDir, 'materials');
        
        if (!fs.existsSync(materialsDir)) {
            fs.mkdirSync(materialsDir, { recursive: true });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = file.name.replace(/ /g, '_');
        const filePath = path.join(materialsDir, fileName);

        console.log(`Writing file to: ${filePath}`);
        fs.writeFileSync(filePath, buffer);

        return NextResponse.json({ success: true, fileName });
    } catch (error: any) {
        console.error('CRITICAL Upload Error:', error);
        return NextResponse.json({ error: `Upload failed: ${error.message}` }, { status: 500 });
    }
}
