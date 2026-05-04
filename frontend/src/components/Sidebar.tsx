import { useState, useCallback } from "react";
import type { FileNode } from "../lib/types";

interface SidebarProps {
  stories: string[];
  selectedStory: string | null;
  fileTree: FileNode[];
  selectedFile: string | null;
  onSelectStory: (story: string) => void;
  onSelectFile: (path: string) => void;
}

function formatName(name: string): string {
  return name
    .replace(/\.md$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function FileTreeNode({
  node,
  depth,
  selectedFile,
  onSelectFile,
  expandedDirs,
  toggleDir,
}: {
  node: FileNode;
  depth: number;
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
  expandedDirs: Set<string>;
  toggleDir: (path: string) => void;
}) {
  const isExpanded = expandedDirs.has(node.path);
  const isSelected = selectedFile === node.path;
  const paddingLeft = 12 + depth * 16;

  if (node.type === "directory") {
    return (
      <div>
        <button
          onClick={() => toggleDir(node.path)}
          className="w-full text-left flex items-center gap-1.5 py-1 px-2 text-sm text-neutral-600 hover:bg-neutral-100 transition-colors"
          style={{ paddingLeft }}
        >
          <span className="text-[10px] text-neutral-400 w-3">
            {isExpanded ? "▾" : "▸"}
          </span>
          <span className="font-medium text-neutral-500 uppercase text-[11px] tracking-wide">
            {formatName(node.name)}
          </span>
        </button>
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
      className={`w-full text-left py-1 px-2 text-sm transition-colors ${
        isSelected
          ? "bg-neutral-200 text-neutral-900 font-medium"
          : "text-neutral-700 hover:bg-neutral-100"
      }`}
      style={{ paddingLeft }}
    >
      {formatName(node.name)}
    </button>
  );
}

export default function Sidebar({
  stories,
  selectedStory,
  fileTree,
  selectedFile,
  onSelectStory,
  onSelectFile,
}: SidebarProps) {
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

  return (
    <aside className="w-64 border-r border-neutral-200 h-screen flex flex-col bg-neutral-50 flex-shrink-0">
      <div className="p-4 border-b border-neutral-200">
        <h1 className="text-sm font-semibold text-neutral-900 tracking-tight">
          Lorekeeper
        </h1>
      </div>

      <div className="p-3 border-b border-neutral-200">
        <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium block mb-2">
          Stories
        </label>
        {stories.length === 0 ? (
          <p className="text-xs text-neutral-400">No stories yet</p>
        ) : (
          <div className="space-y-0.5">
            {stories.map((story) => (
              <button
                key={story}
                onClick={() => onSelectStory(story)}
                className={`w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                  selectedStory === story
                    ? "bg-neutral-200 text-neutral-900 font-medium"
                    : "text-neutral-600 hover:bg-neutral-100"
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
          />
        ))}
      </div>
    </aside>
  );
}
