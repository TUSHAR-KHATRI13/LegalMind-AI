# LegalMind AI

An AI-powered legal research and drafting assistant for law firms and lawyers. Built with Next.js 16, React 19, Tailwind CSS v4, and Groq (Llama 3.3 70B) for fast, free AI responses.

---

## What's Built So Far (Phase 1 — Complete)

### Chat UI (`app/page.tsx`)
A full-screen dark-themed chat interface with:
- **Left sidebar** — conversation history list + "New conversation" button. Each chat is stored in React state and auto-titled from your first message.
- **Welcome screen** — shown when a conversation is empty, with 4 quick-start legal prompt buttons.
- **Message thread** — renders user and assistant messages with distinct styling. Supports multi-turn conversations (full history is sent to the AI each time).
- **Streaming input area** — textarea that sends on Enter (Shift+Enter for newline). A blinking cursor appears while the AI is responding. Send button shows a spinner while streaming.

### AI API Route (`app/api/chat/route.ts`)
A Next.js App Router route handler at `/api/chat` that:
- Accepts `POST { messages }` — an array of `{ role, content }` objects.
- Streams the AI response back as plain text using the Web Streams API (`ReadableStream`).
- Uses **Groq** with `llama-3.3-70b-versatile` — free tier, extremely fast.
- Includes a legal assistant system prompt instructing the model to cite statutes, flag jurisdiction issues, and stay precise.

### Tech Stack
| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.2 (App Router) |
| UI Library | React 19 |
| Styling | Tailwind CSS v4 |
| AI Model | Llama 3.3 70B via Groq (free) |
| Language | TypeScript |

---

## Project Structure

```
legalmindai/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts      ← Groq streaming API endpoint
│   ├── globals.css
│   ├── layout.tsx            ← Root layout (fonts, metadata)
│   └── page.tsx              ← Chat UI (sidebar + message thread)
├── .env.local                ← Your API keys (gitignored)
├── .gitignore
├── package.json
└── README.md
```

---

## Setup

**1. Install dependencies**
```bash
npm install
```

**2. Add your Groq API key to `.env.local`**
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
```
Get a free key at [console.groq.com](https://console.groq.com) — no credit card needed.

**3. Run the dev server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How It Works

```
User types a message
        ↓
page.tsx sends POST /api/chat
  { messages: [{role, content}, ...] }
        ↓
route.ts calls Groq API with streaming
  (full conversation history + system prompt)
        ↓
ReadableStream pipes tokens back to the browser
        ↓
page.tsx reads the stream chunk-by-chunk
  and updates the UI in real time
```

Multi-turn memory works by sending the **full conversation history** on every request — the AI sees all prior messages and responds in context.

---

## What's Planned (Not Built Yet)

### Phase 2 — Document Analysis
- PDF upload and text extraction
- RAG pipeline: chunk text → embed → store in Supabase pgvector → retrieve relevant chunks
- Ask questions about uploaded documents

### Phase 3 — Case Research
- CourtListener API integration (free US case law database)
- Search real court decisions by topic, jurisdiction, or citation
- Summarize and analyze case law

### Phase 4 — Auth + Multi-user
- Supabase Auth (email/password, Google OAuth)
- Per-user conversation history stored in PostgreSQL
- Conversation persistence across sessions

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq API key for Llama 3.3 70B |
| `SUPABASE_URL` | (Phase 2) Supabase project URL |
| `SUPABASE_ANON_KEY` | (Phase 2) Supabase public anon key |

All env files are gitignored via `.env*` in `.gitignore`.
