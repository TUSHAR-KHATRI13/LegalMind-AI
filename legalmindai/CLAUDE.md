@AGENTS.md

# LegalMind AI — Project Context

## What This Is
A full-stack legal AI SaaS platform for law firms and lawyers. Built with Next.js 16 App Router, React 19, Tailwind CSS v4, TypeScript.

## Current State (Phase 1 — Complete)
- `app/page.tsx` — chat UI with sidebar, message thread, streaming responses. Client component (`"use client"`).
- `app/api/chat/route.ts` — POST route handler. Accepts `{ messages }`, streams AI response back as plain text via `ReadableStream`.
- AI provider: **Groq** (`groq-sdk`) with `llama-3.3-70b-versatile`. Key stored in `.env.local` as `GROQ_API_KEY`.
- Conversations are in-memory React state (no database yet).

## Architecture Pattern
The chat route receives the full conversation history on every request and prepends a legal system prompt. Responses stream token-by-token from Groq back to the browser via the Web Streams API.

## Planned Phases
- Phase 2: PDF upload → text extraction → RAG with Supabase pgvector
- Phase 3: CourtListener API for real US case law search
- Phase 4: Supabase Auth + persistent conversation storage

## Key Rules
- This is Next.js 16 with breaking changes — read `node_modules/next/dist/docs/` before writing route handlers or layouts.
- Route handlers use the Web `Request`/`Response` API — not `NextApiRequest`/`NextApiResponse`.
- All env files are gitignored. Never commit `.env.local` or `.env`.
- Tailwind v4 is in use — no `tailwind.config.js`, configuration is in CSS.
