import Groq from "groq-sdk";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are LegalMind AI, an expert legal assistant for law firms and lawyers. You provide accurate, well-reasoned legal analysis, help draft documents, research case law, and explain complex legal concepts clearly.

Always:
- Cite relevant statutes, regulations, or case law when applicable
- Flag when professional judgment or jurisdiction-specific advice is needed
- Be precise and concise — lawyers value clarity and accuracy
- Note any important caveats or limitations

You are not a substitute for qualified legal counsel, but a powerful research and drafting assistant.`;

export async function POST(request: Request) {
  const { messages } = await request.json();

  const stream = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    stream: true,
    max_tokens: 8192,
  });

  const readable = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) controller.enqueue(encoder.encode(text));
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
