# Lumen Second Brain 🧠✨

A minimalist, high-performance, Markdown-first personal wiki and "Second Brain" equipped with an intelligent AI Orchestrator. Lumen allows you to capture notes, automatically generate interactive flashcards from your files, instantly map your thoughts on a dynamic physics-based knowledge graph, and chat with your materials.

## Features

- **🪄 AI Orchestrator**: Uses Gemini 2.5 Flash / Groq (Llama 3.3) for high-performance extraction of text, PDFs, and Images into structured markdown.
- **📚 NotebookLM-Style Chat**: A resizable slide-out floating chat panel accessible from every page. Chat directly with the AI, which has access to all your notes and study materials.
- **🕸️ Interactive Knowledge Graph**: A custom HTML5 Canvas physics simulation that maps connections between your notes based on shared keywords and ideas. You can drag nodes, hover to preview, and double-click to navigate.
- **✏️ Editable UI**: Inline note renaming and horizontally resizable sidebars for absolute layout control.
- **⚡ Next.js 16 (Turbopack)**: Blazing fast server-rendered application. 
- **🚀 Native File Management**: Directly upload and delete `.md` notes and materials (PDFs, images) straight from the UI.

## Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
git clone <your-repository-url>
cd lumen
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root directory and add your API keys:
```env
# Required for primary Orchestrator and Vision processing (Free tier works perfectly)
GEMINI_API_KEY=your_gemini_api_key_here

# Optional Fallback for text/orchestration
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to launch Lumen.

## Tech Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS
- Gemini / Groq / Ollama SDKs
- Native Markdown rendering + dynamic frontmatter (gray-matter)

## Structure
- `/content`: Your Markdown notes live here.
- `/public/materials`: Your uploaded reference material (PDFs/Images) live here.

---
*Built for absolute performance and seamless studying.*
