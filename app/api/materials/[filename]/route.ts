import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function DELETE(request: Request, context: { params: Promise<{ filename: string }> }) {
    try {
        const params = await context.params;
        const filename = params.filename;

        const filePath = path.join(process.cwd(), 'public', 'materials', filename);

        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'Material not found' }, { status: 404 });
        }

        fs.unlinkSync(filePath);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting material:', error);
        return NextResponse.json({ error: 'Failed to delete material' }, { status: 500 });
    }
}
