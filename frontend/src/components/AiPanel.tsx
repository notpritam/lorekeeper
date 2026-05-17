import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { addFeedback } from "../lib/api";
import type { ChatMessage } from "../lib/types";

interface AiPanelProps {
  filePath: string | null;
  story: string | null;
  width: number;
  collapsed: boolean;
  onRefreshTree: () => void;
  onToggleCollapse: () => void;
}

const QUICK_ACTIONS = [
  {
    label: "Write next scene",
    prompt:
      "Write the next scene based on direction.md. Read relevant character files and the previous scene first, then create the scene folder and write the draft.",
  },
  {
    label: "Check consistency",
    prompt:
      "Check the story for consistency issues. Review the knowledge matrix, character states, world rules, and timeline. Report any problems.",
  },
  {
    label: "Update state files",
    prompt:
      "Update character state files and consistency tracking (knowledge matrix, promises, threads, timeline) for the most recently written scene.",
  },
  {
    label: "Suggest what happens next",
    prompt:
      "Based on the current story progress, direction.md, and active plot threads, suggest what should happen in the next scene.",
  },
];

export default function AiPanel({
  filePath,
  story,
  width,
  collapsed,
  onRefreshTree,
  onToggleCollapse,
}: AiPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [noteMode, setNoteMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (messagesEndRef.current?.scrollIntoView) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streamText]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || !story || streaming) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setStreaming(true);
      setStreamText("");
      setActiveTools([]);

      const controller = new AbortController();
      abortRef.current = controller;

      let fullText = "";
      const tools: string[] = [];

      try {
        let message = text.trim();
        if (filePath) {
          message = `[Currently viewing: ${filePath}]\n\n${message}`;
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ story, message }),
          signal: controller.signal,
        });

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const event = JSON.parse(line);

              if (event.type === "text") {
                fullText += event.content;
                setStreamText(fullText);
              } else if (event.type === "tool_start") {
                tools.push(event.tool);
                setActiveTools([...tools]);
              } else if (event.type === "done" || event.type === "result") {
                if (tools.length > 0) onRefreshTree();
              }
            } catch {
              /* skip */
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          fullText =
            fullText ||
            "Failed to get a response. Make sure the backend is running.";
        }
      }

      setStreaming(false);
      setStreamText("");
      setActiveTools([]);
      abortRef.current = null;

      if (fullText.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: fullText,
            timestamp: Date.now(),
            tools: tools.length > 0 ? tools : undefined,
          },
        ]);
      }
    },
    [story, streaming, filePath, onRefreshTree]
  );

  const handleSaveNote = useCallback(async () => {
    if (!input.trim() || !story) return;
    await addFeedback(story, input.trim());
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: `[Note saved] ${input.trim()}`,
        timestamp: Date.now(),
      },
    ]);
    setInput("");
    setNoteMode(false);
  }, [input, story]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteMode) {
      handleSaveNote();
    } else {
      sendMessage(input);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (noteMode) {
        handleSaveNote();
      } else {
        sendMessage(input);
      }
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  if (collapsed) {
    return (
      <aside className="w-10 border-l border-[var(--border)] h-screen flex flex-col items-center py-3 bg-[var(--bg-secondary)] flex-shrink-0">
        <button
          onClick={onToggleCollapse}
          className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          title="Expand AI panel"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
          </svg>
        </button>
      </aside>
    );
  }

  if (!story) {
    return (
      <aside
        className="border-l border-[var(--border)] h-screen flex flex-col bg-[var(--bg-secondary)] flex-shrink-0"
        style={{ width }}
      >
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-xs text-[var(--text-muted)] text-center">
            Select a story to start the AI assistant
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="border-l border-[var(--border)] h-screen flex flex-col bg-[var(--bg-secondary)] flex-shrink-0"
      style={{ width }}
    >
      <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-xs font-medium text-[var(--text-primary)]">
            AI Assistant
          </h2>
          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{story}</p>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              Clear
            </button>
          )}
          <button
            onClick={onToggleCollapse}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            title="Collapse AI panel"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M13 5l7 7-7 7M6 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {messages.length === 0 && !streaming && (
          <div className="space-y-3 mt-4">
            <p className="text-xs text-[var(--text-muted)] text-center">
              Ask me to write scenes, check consistency, or manage your story
            </p>
            <div className="space-y-1.5">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => sendMessage(action.prompt)}
                  className="w-full text-left text-xs px-3 py-2 rounded border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:border-[var(--border)] transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
            {filePath && (
              <div className="mt-4">
                <p className="text-[10px] text-[var(--text-muted)] mb-1">
                  Current file
                </p>
                <p className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-tertiary)] border border-[var(--border)] rounded px-2 py-1">
                  {filePath}
                </p>
              </div>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={msg.role === "user" ? "flex justify-end" : ""}
          >
            <div
              className={
                msg.role === "user"
                  ? "bg-[var(--user-msg-bg)] text-[var(--user-msg-text)] rounded-lg px-3 py-2 max-w-[85%] text-xs"
                  : "text-xs text-[var(--text-secondary)] max-w-full"
              }
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-sm max-w-none [&_p]:text-xs [&_p]:leading-relaxed [&_code]:text-[10px] [&_pre]:text-[10px] [&_li]:text-xs [&_h1]:text-sm [&_h2]:text-xs [&_h3]:text-xs">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                  {msg.tools && msg.tools.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {[...new Set(msg.tools)].map((tool, i) => (
                        <span
                          key={`${tool}-${i}`}
                          className="text-[10px] px-1.5 py-0.5 bg-[var(--badge-bg)] text-[var(--badge-text)] rounded"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {streaming && (
          <div className="text-xs text-[var(--text-secondary)]">
            {activeTools.length > 0 && (
              <div className="flex items-center gap-1.5 mb-2 text-[10px] text-[var(--text-muted)]">
                <span className="inline-block w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                {activeTools[activeTools.length - 1]}...
              </div>
            )}
            {streamText ? (
              <div className="prose prose-sm max-w-none [&_p]:text-xs [&_p]:leading-relaxed [&_code]:text-[10px]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {streamText}
                </ReactMarkdown>
                <span className="inline-block w-1.5 h-3 bg-[var(--text-muted)] animate-pulse ml-0.5" />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <span className="inline-block w-1.5 h-1.5 bg-[var(--text-muted)] rounded-full animate-pulse" />
                <span className="text-[10px]">Thinking...</span>
              </div>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-[var(--border)] flex-shrink-0">
        {streaming ? (
          <button
            onClick={handleStop}
            className="w-full text-xs py-2 border border-[var(--border)] rounded text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            Stop generating
          </button>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  noteMode
                    ? "Write a note (plot feedback, issues, ideas)..."
                    : "Ask about your story..."
                }
                rows={2}
                className={`flex-1 text-xs px-3 py-2 border rounded bg-[var(--input-bg)] text-[var(--text-primary)] resize-none focus:outline-none transition-colors placeholder:text-[var(--text-muted)] ${
                  noteMode
                    ? "border-amber-500/50 focus:border-amber-500"
                    : "border-[var(--input-border)] focus:border-[var(--input-focus)]"
                }`}
              />
              <div className="flex flex-col gap-1">
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className={`text-xs px-3 py-1.5 rounded disabled:opacity-30 transition-colors ${
                    noteMode
                      ? "bg-amber-500 text-white hover:bg-amber-600"
                      : "bg-[var(--accent)] text-[var(--bg-primary)] hover:opacity-80"
                  }`}
                >
                  {noteMode ? "Save" : "Send"}
                </button>
                <button
                  type="button"
                  onClick={() => setNoteMode(!noteMode)}
                  className={`text-[10px] px-2 py-1 rounded border transition-colors ${
                    noteMode
                      ? "border-amber-500/50 text-amber-500 bg-amber-500/10"
                      : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  }`}
                  title={noteMode ? "Switch to chat" : "Switch to note mode"}
                >
                  {noteMode ? "Chat" : "Note"}
                </button>
              </div>
            </form>
            {noteMode && (
              <p className="text-[10px] text-amber-500 mt-1">
                Notes are saved for the AI to reference in future conversations
              </p>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
