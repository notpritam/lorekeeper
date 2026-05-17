import { useState, useRef, useEffect } from "react";

interface CreateModalProps {
  type: "scene" | "character" | "story";
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

const LABELS: Record<string, { title: string; label: string; placeholder: string }> = {
  scene: {
    title: "Scene",
    label: "Scene name (e.g. the-young-prince)",
    placeholder: "the-young-prince",
  },
  character: {
    title: "Character",
    label: "Character name (e.g. Sakura)",
    placeholder: "sakura",
  },
  story: {
    title: "Story",
    label: "Story name (e.g. the-last-hokage)",
    placeholder: "the-last-hokage",
  },
};

export default function CreateModal({ type, onConfirm, onCancel }: CreateModalProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    const slug = trimmed.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    onConfirm(slug);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[var(--overlay)]" onClick={onCancel} />
      <form
        onSubmit={handleSubmit}
        className="relative bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg p-6 w-80"
      >
        <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">
          New {LABELS[type].title}
        </h3>
        <label className="block text-xs text-[var(--text-muted)] mb-1.5">
          {LABELS[type].label}
        </label>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={LABELS[type].placeholder}
          className="w-full text-sm px-3 py-2 border border-[var(--input-border)] rounded bg-[var(--input-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--input-focus)] placeholder:text-[var(--text-muted)]"
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs px-3 py-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!value.trim()}
            className="text-xs px-3 py-1.5 bg-[var(--accent)] text-[var(--bg-primary)] rounded hover:opacity-80 disabled:opacity-30"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}
