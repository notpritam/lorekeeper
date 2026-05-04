import { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface EditorProps {
  filePath: string | null;
  content: string;
  onSave: (content: string) => Promise<void>;
}

function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

function fileName(path: string): string {
  const parts = path.split("/");
  const name = parts[parts.length - 1].replace(/\.md$/, "");
  const parent = parts.length > 1 ? parts[parts.length - 2] : "";

  const formatted = name
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  if (parent && parent !== name) {
    const formattedParent = parent
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return `${formattedParent} / ${formatted}`;
  }
  return formatted;
}

export default function Editor({ filePath, content, onSave }: EditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditContent(content);
    setIsEditing(false);
  }, [content, filePath]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await onSave(editContent);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }, [editContent, onSave]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (isEditing) handleSave();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "e") {
        e.preventDefault();
        setIsEditing((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isEditing, handleSave]);

  if (!filePath) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-neutral-400 text-sm">
            Select a file from the sidebar
          </p>
          <p className="text-neutral-300 text-xs mt-1">
            or create a new story to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white min-w-0">
      <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-200">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-medium text-neutral-900">
            {fileName(filePath)}
          </h2>
          {isEditing && (
            <span className="text-[11px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
              Editing
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-neutral-400">
            {wordCount(isEditing ? editContent : content)} words
          </span>
          {isEditing ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditContent(content);
                  setIsEditing(false);
                }}
                className="text-xs px-3 py-1 text-neutral-500 hover:text-neutral-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="text-xs px-3 py-1 bg-neutral-900 text-white rounded hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="text-xs px-3 py-1 border border-neutral-200 rounded text-neutral-600 hover:bg-neutral-50 transition-colors"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isEditing ? (
          <textarea
            className="editor-textarea"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            spellCheck={false}
            autoFocus
          />
        ) : (
          <div className="prose prose-neutral prose-sm max-w-none p-8">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
