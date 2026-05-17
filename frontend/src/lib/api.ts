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

export async function createScene(story: string, slug: string): Promise<string> {
  const res = await fetch(`${BASE}/scene`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ story, slug }),
  });
  if (!res.ok) throw new Error("Failed to create scene");
  const data = await res.json();
  return data.name;
}

export async function createCharacter(story: string, name: string): Promise<string> {
  const res = await fetch(`${BASE}/character`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ story, name }),
  });
  if (!res.ok) throw new Error("Failed to create character");
  const data = await res.json();
  return data.name;
}

export interface ReaderChapter {
  scene: string;
  title: string;
  content: string;
  wordCount: number;
  readTime: number;
  hasCover: boolean;
}

export interface ReaderData {
  title: string;
  chapters: ReaderChapter[];
}

export interface Annotation {
  id: string;
  type: "highlight" | "bookmark" | "copyedit";
  chapterScene: string;
  startOffset: number;
  endOffset: number;
  selectedText: string;
  color?: string;
  comment?: string;
  suggestion?: string;
  createdAt: number;
}

export async function fetchReader(story: string): Promise<ReaderData> {
  const res = await fetch(`${BASE}/reader/${encodeURIComponent(story)}`);
  if (!res.ok) throw new Error("Failed to fetch reader data");
  return res.json();
}

export async function fetchAnnotations(story: string): Promise<Annotation[]> {
  const res = await fetch(`${BASE}/reader/${encodeURIComponent(story)}/annotations`);
  if (!res.ok) return [];
  return res.json();
}

export async function saveAnnotations(story: string, annotations: Annotation[]): Promise<void> {
  await fetch(`${BASE}/reader/${encodeURIComponent(story)}/annotations`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(annotations),
  });
}

export function getCoverUrl(story: string, scene: string): string {
  return `${BASE}/reader/${encodeURIComponent(story)}/cover/${encodeURIComponent(scene)}`;
}

export async function addFeedback(
  story: string,
  content: string
): Promise<void> {
  const res = await fetch(`${BASE}/feedback/${encodeURIComponent(story)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("Failed to save feedback");
}

export async function getFeedback(story: string): Promise<string> {
  const res = await fetch(`${BASE}/feedback/${encodeURIComponent(story)}`);
  if (!res.ok) return "";
  const data = await res.json();
  return data.content || "";
}

// --- Storyboard ---

export interface PanelInfo {
  id: string;
  page: number;
  panelNum: string;
  beatName: string;
  size: string;
  shot?: string;
  characters?: string;
  keyDetail?: string;
  prompt?: string;
  narration?: string;
  dialogue?: string;
  sfx?: string;
}

export interface SceneSummary {
  scene: string;
  hasVisuals: boolean;
  panelCount: number;
}

export async function fetchStoryboardScenes(story: string): Promise<SceneSummary[]> {
  const res = await fetch(`${BASE}/storyboard/${encodeURIComponent(story)}`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchStoryboardPanels(
  story: string,
  scene: string
): Promise<PanelInfo[]> {
  const res = await fetch(
    `${BASE}/storyboard/${encodeURIComponent(story)}/${encodeURIComponent(scene)}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data.panels;
}

// --- Manga Reader ---

export interface MangaPanel extends PanelInfo {
  imageUrl: string | null;
}

export interface MangaData {
  panels: MangaPanel[];
  pageImages: Record<number, string>;
}

export async function fetchMangaPanels(story: string, scene: string): Promise<MangaData> {
  const res = await fetch(`${BASE}/manga/${encodeURIComponent(story)}/${encodeURIComponent(scene)}`);
  if (!res.ok) return { panels: [], pageImages: {} };
  const data = await res.json();
  return { panels: data.panels, pageImages: data.pageImages || {} };
}

export async function uploadSceneCover(story: string, scene: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  await fetch(`${BASE}/reader/${encodeURIComponent(story)}/cover/${encodeURIComponent(scene)}`, {
    method: "POST",
    body: form,
  });
}

// --- Gallery: Characters ---

export interface GalleryCategory {
  name: string;
  imageCount: number;
}

export async function fetchGalleryCharacters(story: string): Promise<GalleryCategory[]> {
  const res = await fetch(`${BASE}/gallery/${encodeURIComponent(story)}/characters`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchCharacterImages(story: string, character: string): Promise<ImageMeta[]> {
  const res = await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/characters/${encodeURIComponent(character)}`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function uploadCharacterImage(
  story: string,
  character: string,
  file: File,
  label?: string
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  if (label) form.append("label", label);
  const res = await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/characters/${encodeURIComponent(character)}`,
    { method: "POST", body: form }
  );
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.filename;
}

export async function deleteCharacterImage(
  story: string,
  character: string,
  filename: string
): Promise<void> {
  await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/characters/${encodeURIComponent(character)}/${encodeURIComponent(filename)}`,
    { method: "DELETE" }
  );
}

export function getCharacterImageUrl(story: string, character: string, filename: string): string {
  return `${BASE}/gallery/${encodeURIComponent(story)}/characters/${encodeURIComponent(character)}/${encodeURIComponent(filename)}`;
}

// --- Gallery: World ---

export async function fetchGalleryWorld(story: string): Promise<GalleryCategory[]> {
  const res = await fetch(`${BASE}/gallery/${encodeURIComponent(story)}/world`);
  if (!res.ok) return [];
  return res.json();
}

export async function fetchWorldImages(story: string, category: string): Promise<ImageMeta[]> {
  const res = await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/world/${encodeURIComponent(category)}`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function uploadWorldImage(
  story: string,
  category: string,
  file: File,
  label?: string
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  if (label) form.append("label", label);
  const res = await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/world/${encodeURIComponent(category)}`,
    { method: "POST", body: form }
  );
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.filename;
}

export async function deleteWorldImage(
  story: string,
  category: string,
  filename: string
): Promise<void> {
  await fetch(
    `${BASE}/gallery/${encodeURIComponent(story)}/world/${encodeURIComponent(category)}/${encodeURIComponent(filename)}`,
    { method: "DELETE" }
  );
}

export function getWorldImageUrl(story: string, category: string, filename: string): string {
  return `${BASE}/gallery/${encodeURIComponent(story)}/world/${category}/images/${encodeURIComponent(filename)}`;
}

// --- Image Management ---

export interface ImageMeta {
  filename: string;
  panel?: string;
  page?: number;
  label?: string;
  uploadedAt: string;
}

export async function fetchSceneImages(
  story: string,
  scene: string
): Promise<ImageMeta[]> {
  const res = await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function uploadSceneImage(
  story: string,
  scene: string,
  file: File,
  meta?: { panel?: string; page?: number; label?: string; filename?: string }
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  if (meta?.panel) form.append("panel", meta.panel);
  if (meta?.page !== undefined) form.append("page", String(meta.page));
  if (meta?.label) form.append("label", meta.label);
  if (meta?.filename) form.append("filename", meta.filename);

  const res = await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}`,
    { method: "POST", body: form }
  );
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.filename;
}

export async function updateSceneImageMeta(
  story: string,
  scene: string,
  filename: string,
  meta: Partial<ImageMeta>
): Promise<void> {
  await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}/${encodeURIComponent(filename)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meta),
    }
  );
}

export async function deleteSceneImage(
  story: string,
  scene: string,
  filename: string
): Promise<void> {
  await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}/${encodeURIComponent(filename)}`,
    { method: "DELETE" }
  );
}

export async function unlinkSceneImage(
  story: string,
  scene: string,
  filename: string
): Promise<void> {
  await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}/${encodeURIComponent(filename)}/unlink`,
    { method: "POST" }
  );
}

export function getSceneImageUrl(story: string, scene: string, filename: string): string {
  return `${BASE}/images/${encodeURIComponent(story)}/scenes/${encodeURIComponent(scene)}/${encodeURIComponent(filename)}`;
}

export async function fetchReferenceImages(story: string): Promise<ImageMeta[]> {
  const res = await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/references`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function uploadReferenceImage(
  story: string,
  file: File,
  meta?: { label?: string; category?: string; filename?: string }
): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  if (meta?.label) form.append("label", meta.label);
  if (meta?.category) form.append("category", meta.category);
  if (meta?.filename) form.append("filename", meta.filename);

  const res = await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/references`,
    { method: "POST", body: form }
  );
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.filename;
}

export async function deleteReferenceImage(
  story: string,
  filename: string
): Promise<void> {
  await fetch(
    `${BASE}/images/${encodeURIComponent(story)}/references/${encodeURIComponent(filename)}`,
    { method: "DELETE" }
  );
}

export function getReferenceImageUrl(story: string, filename: string): string {
  return `${BASE}/images/${encodeURIComponent(story)}/references/${encodeURIComponent(filename)}`;
}
