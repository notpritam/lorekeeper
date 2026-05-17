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
      <div className="flex-1 flex items-center justify-center bg-[var(--bg-primary)]">
        <div className="text-center">
          <p className="text-[var(--text-muted)] text-sm">
            Select a file from the sidebar
          </p>
          <p className="text-[var(--text-muted)] opacity-60 text-xs mt-1">
            or create a new story to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-primary)] min-w-0">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">
            {fileName(filePath)}
          </h2>
          {isEditing && (
            <span className="text-[11px] bg-[var(--accent)] text-[var(--bg-primary)] px-1.5 py-0.5 rounded font-medium">
              Editing
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[var(--text-muted)]">
            {wordCount(isEditing ? editContent : content)} words
          </span>
          {isEditing ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditContent(content);
                  setIsEditing(false);
                }}
                className="text-xs px-3 py-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="text-xs px-3 py-1 bg-[var(--accent)] text-[var(--bg-primary)] rounded hover:opacity-80 transition-opacity disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="text-xs px-3 py-1 border border-[var(--border)] rounded text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors"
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
          <div className="prose prose-sm max-w-none p-8">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
