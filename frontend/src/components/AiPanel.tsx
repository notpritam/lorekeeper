import { useState } from "react";

type Tab = "context" | "chat";

export default function AiPanel({ filePath }: { filePath: string | null }) {
  const [activeTab, setActiveTab] = useState<Tab>("context");

  return (
    <aside className="w-80 border-l border-neutral-200 h-screen flex flex-col bg-neutral-50 flex-shrink-0">
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveTab("context")}
          className={`flex-1 text-xs py-3 font-medium transition-colors ${
            activeTab === "context"
              ? "text-neutral-900 border-b-2 border-neutral-900"
              : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          Context
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex-1 text-xs py-3 font-medium transition-colors ${
            activeTab === "chat"
              ? "text-neutral-900 border-b-2 border-neutral-900"
              : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          AI Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "context" ? (
          <div className="space-y-4">
            {filePath ? (
              <>
                <div>
                  <h3 className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium mb-2">
                    Current File
                  </h3>
                  <p className="text-xs text-neutral-600 font-mono bg-white border border-neutral-200 rounded px-2 py-1.5">
                    {filePath}
                  </p>
                </div>
                <div>
                  <h3 className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium mb-2">
                    Quick Actions
                  </h3>
                  <div className="space-y-1.5">
                    <button className="w-full text-left text-xs px-3 py-2 rounded border border-neutral-200 text-neutral-600 hover:bg-white transition-colors">
                      Check consistency
                    </button>
                    <button className="w-full text-left text-xs px-3 py-2 rounded border border-neutral-200 text-neutral-600 hover:bg-white transition-colors">
                      Generate scene draft
                    </button>
                    <button className="w-full text-left text-xs px-3 py-2 rounded border border-neutral-200 text-neutral-600 hover:bg-white transition-colors">
                      Suggest what happens next
                    </button>
                    <button className="w-full text-left text-xs px-3 py-2 rounded border border-neutral-200 text-neutral-600 hover:bg-white transition-colors">
                      Update character state
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-neutral-400">
                Select a file to see context
              </p>
            )}

            <div>
              <h3 className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium mb-2">
                Keyboard Shortcuts
              </h3>
              <div className="space-y-1 text-xs text-neutral-500">
                <div className="flex justify-between">
                  <span>Toggle edit</span>
                  <kbd className="font-mono text-neutral-400 bg-white border border-neutral-200 px-1 rounded text-[10px]">
                    Cmd+E
                  </kbd>
                </div>
                <div className="flex justify-between">
                  <span>Save file</span>
                  <kbd className="font-mono text-neutral-400 bg-white border border-neutral-200 px-1 rounded text-[10px]">
                    Cmd+S
                  </kbd>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-xs text-neutral-400">
                  Claude Code integration
                </p>
                <p className="text-[11px] text-neutral-300 mt-1">
                  Coming soon
                </p>
              </div>
            </div>
            <div className="mt-auto">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask about your story..."
                  disabled
                  className="flex-1 text-xs px-3 py-2 border border-neutral-200 rounded bg-white text-neutral-400 placeholder:text-neutral-300"
                />
                <button
                  disabled
                  className="text-xs px-3 py-2 bg-neutral-200 text-neutral-400 rounded"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
