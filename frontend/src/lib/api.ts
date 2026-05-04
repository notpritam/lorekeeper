import type { FileNode } from "./types";

const BASE = "/api";

export async function fetchStories(): Promise<string[]> {
  const res = await fetch(`${BASE}/stories`);
  if (!res.ok) throw new Error("Failed to fetch stories");
  return res.json();
}

export async function fetchTree(story: string): Promise<FileNode[]> {
  const res = await fetch(`${BASE}/tree/${encodeURIComponent(story)}`);
  if (!res.ok) throw new Error("Failed to fetch tree");
  return res.json();
}

export async function fetchFile(filePath: string): Promise<string> {
  const res = await fetch(`${BASE}/file?path=${encodeURIComponent(filePath)}`);
  if (!res.ok) throw new Error("File not found");
  const data = await res.json();
  return data.content;
}

export async function saveFile(filePath: string, content: string): Promise<void> {
  const res = await fetch(`${BASE}/file?path=${encodeURIComponent(filePath)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("Failed to save");
}

export async function createStory(name: string): Promise<void> {
  const res = await fetch(`${BASE}/stories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error("Failed to create story");
}
