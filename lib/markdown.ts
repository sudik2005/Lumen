import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const contentDirectory = path.join(process.cwd(), 'content');

export interface NoteMetadata {
    slug: string;
    title: string;
    date: string;
    excerpt?: string;
    [key: string]: any;
}

export function getAllNotes(): NoteMetadata[] {
    const fileNames = fs.readdirSync(contentDirectory);
    const allNotes = fileNames
        .filter((fileName) => fileName.endsWith('.md'))
        .map((fileName) => {
            const slug = fileName.replace(/\.md$/, '');
            const fullPath = path.join(contentDirectory, fileName);
            const fileContents = fs.readFileSync(fullPath, 'utf8');
            const { data } = matter(fileContents);

            return {
                slug,
                title: data.title || slug,
                date: data.date || '',
                excerpt: data.excerpt || '',
                ...data,
            };
        });

    return allNotes.sort((a, b) => a.title.localeCompare(b.title));
}

export function getNoteBySlug(slug: string) {
    const fullPath = path.join(contentDirectory, `${slug}.md`);
    
    if (!fs.existsSync(fullPath)) {
        return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    return {
        slug,
        metadata: {
            title: data.title || slug,
            date: data.date || '',
            excerpt: data.excerpt || '',
            ...data,
        },
        content,
    };
}
export function getMaterials(): string[] {
    const materialsDir = path.join(process.cwd(), 'public', 'materials');
    if (!fs.existsSync(materialsDir)) return [];
    
    return fs.readdirSync(materialsDir)
                .filter(f => !f.startsWith('.'))
                .sort((a,b) => a.localeCompare(b));
}
