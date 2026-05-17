import { useState, useCallback } from "react";
import type { FileNode } from "../lib/types";
import { useTheme } from "../lib/theme";
import type { Theme } from "../lib/theme";

interface SidebarProps {
  stories: string[];
  selectedStory: string | null;
  fileTree: FileNode[];
  selectedFile: string | null;
  width: number;
  collapsed: boolean;
  onSelectStory: (story: string) => void;
  onSelectFile: (path: string) => void;
  onCreateScene: () => void;
  onCreateCharacter: () => void;
  onCreateStory: () => void;
  onOpenReader: () => void;
  onOpenGallery: () => void;
  onToggleCollapse: () => void;
}

function formatName(name: string): string {
  return name
    .replace(/\.md$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const CREATABLE_SECTIONS = new Set(["characters", "scenes"]);

const THEME_OPTIONS: { value: Theme; label: string; color: string; ring: string }[] = [
  { value: "noir", label: "Noir", color: "bg-black", ring: "ring-white" },
  { value: "dark", label: "Dark", color: "bg-[#0a0a1a]", ring: "ring-[#c9a84c]" },
  { value: "paper", label: "Paper", color: "bg-[#f5f0e8]", ring: "ring-[#1a1a1a]" },
];

function FileTreeNode({
  node,
  depth,
  selectedFile,
  onSelectFile,
  expandedDirs,
  toggleDir,
  onCreateScene,
  onCreateCharacter,
}: {
  node: FileNode;
  depth: number;
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
  expandedDirs: Set<string>;
  toggleDir: (path: string) => void;
  onCreateScene: () => void;
  onCreateCharacter: () => void;
}) {
  const isExpanded = expandedDirs.has(node.path);
  const isSelected = selectedFile === node.path;
  const paddingLeft = 12 + depth * 16;
  const canCreate = depth === 0 && CREATABLE_SECTIONS.has(node.name);

  if (node.type === "directory") {
    return (
      <div>
        <div className="flex items-center">
          <button
            onClick={() => toggleDir(node.path)}
            className="flex-1 text-left flex items-center gap-1.5 py-1 px-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors"
            style={{ paddingLeft }}
          >
            <span className="text-[10px] text-[var(--text-muted)] w-3">
              {isExpanded ? "▾" : "▸"}
            </span>
            <span className="font-medium text-[var(--text-muted)] uppercase text-[11px] tracking-wide">
              {formatName(node.name)}
            </span>
          </button>
          {canCreate && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                node.name === "scenes" ? onCreateScene() : onCreateCharacter();
              }}
              className="mr-2 w-5 h-5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-active)] rounded transition-colors text-xs"
              title={`New ${node.name === "scenes" ? "scene" : "character"}`}
            >
              +
            </button>
          )}
        </div>
        {isExpanded && node.children && (
          <div>
            {node.children.map((child) => (
              <FileTreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                selectedFile={selectedFile}
                onSelectFile={onSelectFile}
                expandedDirs={expandedDirs}
                toggleDir={toggleDir}
                onCreateScene={onCreateScene}
                onCreateCharacter={onCreateCharacter}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelectFile(node.path)}
      className={`w-full text-left py-1 px-2 text-[12px] flex items-center gap-1.5 transition-colors ${
        isSelected
          ? "bg-[var(--bg-active)] text-[var(--text-primary)] font-medium"
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
      }`}
      style={{ paddingLeft }}
    >
      <span className="w-3 flex-shrink-0" />
      <span>{formatName(node.name)}</span>
    </button>
  );
}

export default function Sidebar({
  stories,
  selectedStory,
  fileTree,
  selectedFile,
  width,
  collapsed,
  onSelectStory,
  onSelectFile,
  onCreateScene,
  onCreateCharacter,
  onCreateStory,
  onOpenReader,
  onOpenGallery,
  onToggleCollapse,
}: SidebarProps) {
  const { theme, setTheme } = useTheme();
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(
    new Set(["characters", "scenes", "timeline", "world", "consistency"])
  );

  const toggleDir = useCallback((path: string) => {
    setExpandedDirs((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  if (collapsed) {
    return (
      <aside className="w-10 border-r border-[var(--border)] h-screen flex flex-col items-center py-3 bg-[var(--bg-secondary)] flex-shrink-0">
        <button
          onClick={onToggleCollapse}
          className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          title="Expand sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 5l7 7-7 7M6 5l7 7-7 7" />
          </svg>
        </button>
      </aside>
    );
  }

  return (
    <aside
      className="border-r border-[var(--border)] h-screen flex flex-col bg-[var(--bg-secondary)] flex-shrink-0"
      style={{ width }}
    >
      <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
        <h1 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
          Lorekeeper
        </h1>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`w-4 h-4 rounded-full ${opt.color} border ${
                  theme === opt.value
                    ? "ring-1 ring-offset-1 ring-offset-[var(--bg-secondary)] " + opt.ring
                    : "border-[var(--border)]"
                } transition-all`}
                title={opt.label}
              />
            ))}
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            title="Collapse sidebar"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-3 border-b border-[var(--border)]">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium">
            Stories
          </label>
          <button
            onClick={onCreateStory}
            className="w-5 h-5 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-active)] rounded transition-colors text-xs"
            title="New story"
          >
            +
          </button>
        </div>
        {stories.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No stories yet</p>
        ) : (
          <div className="space-y-0.5">
            {stories.map((story) => (
              <button
                key={story}
                onClick={() => onSelectStory(story)}
                className={`w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                  selectedStory === story
                    ? "bg-[var(--bg-active)] text-[var(--text-primary)] font-medium"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                }`}
              >
                {formatName(story)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {fileTree.map((node) => (
          <FileTreeNode
            key={node.path}
            node={node}
            depth={0}
            selectedFile={selectedFile}
            onSelectFile={onSelectFile}
            expandedDirs={expandedDirs}
            toggleDir={toggleDir}
            onCreateScene={onCreateScene}
            onCreateCharacter={onCreateCharacter}
          />
        ))}
      </div>

      {selectedStory && (
        <div className="p-3 border-t border-[var(--border)] space-y-2">
          <button
            onClick={onOpenReader}
            className="w-full text-left px-3 py-2 text-xs border border-[var(--border)] rounded text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          >
            Read as story
          </button>
          <button
            onClick={onOpenGallery}
            className="w-full text-left px-3 py-2 text-xs border border-[var(--border)] rounded text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            Image Gallery
          </button>
        </div>
      )}
    </aside>
  );
}
