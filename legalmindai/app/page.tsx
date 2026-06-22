"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}

function newConversation(): Conversation {
  return { id: crypto.randomUUID(), title: "New conversation", messages: [] };
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([
    newConversation(),
  ]);
  const [activeId, setActiveId] = useState<string>(conversations[0].id);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const active = conversations.find((c) => c.id === activeId)!;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active.messages, streaming]);

  function updateConversation(id: string, updater: (c: Conversation) => Conversation) {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  }

  function startNewChat() {
    const c = newConversation();
    setConversations((prev) => [c, ...prev]);
    setActiveId(c.id);
    setInput("");
  }

  async function doSend() {
    const text = input.trim();
    if (!text || streaming) return;

    const userMessage: Message = { role: "user", content: text };
    const updatedMessages = [...active.messages, userMessage];

    updateConversation(activeId, (c) => ({
      ...c,
      title: c.messages.length === 0 ? text.slice(0, 50) : c.title,
      messages: updatedMessages,
    }));

    setInput("");
    setStreaming(true);

    const assistantPlaceholder: Message = { role: "assistant", content: "" };
    updateConversation(activeId, (c) => ({
      ...c,
      messages: [...c.messages, userMessage, assistantPlaceholder],
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const snap = accumulated;
        updateConversation(activeId, (c) => {
          const msgs = [...c.messages];
          msgs[msgs.length - 1] = { role: "assistant", content: snap };
          return { ...c, messages: msgs };
        });
      }
    } catch (err) {
      updateConversation(activeId, (c) => {
        const msgs = [...c.messages];
        msgs[msgs.length - 1] = {
          role: "assistant",
          content: "Something went wrong. Please check your API key and try again.",
        };
        return { ...c, messages: msgs };
      });
    } finally {
      setStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSend();
    }
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-900">
        <div className="p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              L
            </div>
            <span className="font-semibold text-sm text-zinc-100">LegalMind AI</span>
          </div>
          <button
            onClick={startNewChat}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors border border-zinc-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New conversation
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm truncate transition-colors ${
                c.id === activeId
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {c.title}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800 text-xs text-zinc-500">
          <p className="font-medium text-zinc-400 mb-1">LegalMind AI</p>
          <p>Powered by Claude Opus 4.8</p>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center px-6 py-4 border-b border-zinc-800 bg-zinc-900/50">
          <h1 className="text-sm font-medium text-zinc-300 truncate">{active.title}</h1>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {active.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-zinc-100 mb-2">How can I help you today?</h2>
                <p className="text-zinc-500 text-sm max-w-md">
                  Ask me about legal research, contract drafting, case analysis, regulatory compliance, or any legal question you have.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 max-w-lg w-full">
                {[
                  "Summarize key clauses in an NDA",
                  "Explain the elements of a valid contract",
                  "Research case law on fair use doctrine",
                  "Draft a cease and desist letter",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setInput(prompt)}
                    className="text-left px-3 py-2.5 rounded-lg border border-zinc-700 text-xs text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full px-6 py-6 space-y-6">
              {active.messages.map((msg, i) => (
                <div key={i} className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-md bg-blue-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-0.5">
                      L
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : "bg-zinc-800 text-zinc-100 rounded-bl-sm"
                    }`}
                  >
                    {msg.content}
                    {msg.role === "assistant" && streaming && i === active.messages.length - 1 && (
                      <span className="inline-block w-1.5 h-4 bg-zinc-400 ml-0.5 animate-pulse align-text-bottom" />
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-md bg-zinc-700 flex-shrink-0 flex items-center justify-center text-zinc-300 text-xs font-medium mt-0.5">
                      U
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t border-zinc-800 bg-zinc-900/50 p-4">
          <form onSubmit={(e) => { e.preventDefault(); doSend(); }} className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus-within:border-zinc-500 transition-colors">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a legal question… (Shift+Enter for new line)"
                rows={1}
                className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 resize-none outline-none max-h-40 leading-relaxed"
                style={{ fieldSizing: "content" } as React.CSSProperties}
                disabled={streaming}
              />
              <button
                type="submit"
                disabled={!input.trim() || streaming}
                className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white transition-colors flex items-center justify-center"
              >
                {streaming ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-center text-xs text-zinc-600 mt-2">
              LegalMind AI may make mistakes. Verify important legal information with qualified counsel.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
