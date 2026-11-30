"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AssistantMessage } from "@/server/assistant/handler";
import { RenderBlock } from "./registry";
import { SafeText } from "./safe-text";

const SUGGESTIONS = [
  "What projects demonstrate AI engineering?",
  "Explain the architecture of the portfolio assistant.",
  "What backend technologies has Milen actually used?",
  "Where can I download the résumé?",
];
const MAX = 1000;

export function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, stop, error, regenerate, clearError } = useChat<AssistantMessage>({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const busy = status === "submitted" || status === "streaming";
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages]);

  const send = (text: string) => {
    const t = text.trim().slice(0, MAX);
    if (!t || busy) return;
    if (error) clearError();
    void sendMessage({ text: t });
    setInput("");
  };

  return (
    <div className="flex min-h-[28rem] flex-col rounded-2xl border border-line bg-elev">
      <div className="flex-1 space-y-6 p-4 sm:p-6" aria-live="polite" aria-busy={busy} aria-label="Conversation" role="log">
        {messages.length === 0 && (
          <div>
            <p className="text-muted">Ask about Milen&apos;s experience, skills, projects or résumé. Answers come only from this site&apos;s public content, with links to sources.</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}><button type="button" onClick={() => send(s)} className="min-h-11 w-full rounded-lg border border-line bg-bg px-3 py-2 text-left text-sm hover:border-line-strong">{s}</button></li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-fg px-4 py-2.5 text-bg">
                <span className="sr-only">You: </span>{m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
              </p>
            ) : (
              <div className="max-w-full">
                <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-subtle">
                  AI assistant{m.metadata?.mode === "retrieval" ? " · search-only mode" : ""}
                </p>
                {m.parts.map((p, i) => {
                  if (p.type === "text") return <div key={i} className="text-[15px] leading-relaxed"><SafeText text={p.text} /></div>;
                  if (p.type === "data-ui") return <RenderBlock key={i} block={p.data} />;
                  if (p.type === "data-notice") return <p key={i} className="mb-2 text-xs text-warn">{p.data.message}</p>;
                  if (p.type.startsWith("tool-") && p.type !== "tool-show_ui" && "state" in p && p.state !== "output-available")
                    return <p key={i} className="text-xs text-subtle">Looking up {p.type.slice(5).replace(/_/g, " ")}…</p>;
                  return null;
                })}
              </div>
            )}
          </div>
        ))}
        {status === "submitted" && <p className="text-sm text-subtle">Thinking…</p>}
        {error && (
          <div role="alert" className="rounded-lg border border-warn/50 p-3 text-sm">
            <p>{/429/.test(error.message) ? "You're sending messages quickly. Please wait a moment." : "The assistant couldn't answer right now."} You can also browse <Link className="underline" href="/projects">projects</Link>, <Link className="underline" href="/experience">experience</Link> or the <Link className="underline" href="/resume">résumé</Link>.</p>
            <button type="button" onClick={() => regenerate()} className="mt-2 min-h-9 rounded-md border border-line-strong px-3 text-sm">Retry</button>
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form
        className="border-t border-line p-3 sm:p-4"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <label htmlFor="chat-input" className="sr-only">Your question</label>
        <div className="flex items-end gap-2">
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={2}
            maxLength={MAX}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Ask a question…"
            className="min-h-11 flex-1 resize-none rounded-lg border border-line-strong bg-bg px-3 py-2 text-[15px] placeholder:text-subtle"
            aria-describedby="chat-hint"
          />
          {busy ? (
            <button type="button" onClick={() => stop()} className="min-h-11 rounded-lg border border-line-strong px-4 text-sm font-medium">Stop</button>
          ) : (
            <button type="submit" disabled={!input.trim()} className="min-h-11 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50">Send</button>
          )}
        </div>
        <p id="chat-hint" className="mt-2 text-xs text-subtle">AI assistant, not Milen. It can make mistakes; check the linked sources. Don&apos;t share personal information. <Link className="underline" href="/privacy">Privacy</Link></p>
      </form>
    </div>
  );
}
