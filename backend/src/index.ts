import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORIES_DIR = path.resolve(__dirname, "../../stories");
const TEMPLATES_DIR = path.resolve(__dirname, "../../templates");

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
}

function safePath(requestedPath: string): string | null {
  const resolved = path.resolve(STORIES_DIR, requestedPath);
  if (!resolved.startsWith(STORIES_DIR + path.sep) && resolved !== STORIES_DIR)
    return null;
  return resolved;
}

const SORT_ORDER = [
  "story.md",
  "direction.md",
  "characters",
  "scenes",
  "timeline",
  "world",
  "consistency",
];

async function buildTree(
  dir: string,
  relativeTo: string
): Promise<FileNode[]> {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const nodes: FileNode[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "_template") continue;

    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(relativeTo, fullPath);

    if (entry.isDirectory()) {
      const children = await buildTree(fullPath, relativeTo);
      if (children.length > 0) {
        nodes.push({ name: entry.name, path: relPath, type: "directory", children });
      }
    } else if (entry.name.endsWith(".md")) {
      nodes.push({ name: entry.name, path: relPath, type: "file" });
    }
  }

  return nodes.sort((a, b) => {
    const ai = SORT_ORDER.indexOf(a.name);
    const bi = SORT_ORDER.indexOf(b.name);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

const app = new Hono();

app.use("*", cors());

app.get("/api/stories", async (c) => {
  try {
    const entries = await fs.readdir(STORIES_DIR, { withFileTypes: true });
    const stories = entries
      .filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== "_template")
      .map((e) => e.name);
    return c.json(stories);
  } catch {
    return c.json([]);
  }
});

app.get("/api/tree/:story", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid path" }, 400);

  const tree = await buildTree(storyDir, storyDir);
  return c.json(tree);
});

app.get("/api/file", async (c) => {
  const reqPath = c.req.query("path");
  if (!reqPath) return c.json({ error: "Path required" }, 400);

  const filePath = safePath(reqPath);
  if (!filePath) return c.json({ error: "Invalid path" }, 400);

  try {
    const content = await fs.readFile(filePath, "utf-8");
    return c.json({ content });
  } catch {
    return c.json({ error: "File not found" }, 404);
  }
});

app.put("/api/file", async (c) => {
  const reqPath = c.req.query("path");
  if (!reqPath) return c.json({ error: "Path required" }, 400);

  const filePath = safePath(reqPath);
  if (!filePath) return c.json({ error: "Invalid path" }, 400);

  try {
    const body = await c.req.json<{ content: string }>();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, body.content, "utf-8");
    return c.json({ ok: true });
  } catch {
    return c.json({ error: "Failed to save" }, 500);
  }
});

app.post("/api/stories", async (c) => {
  const body = await c.req.json<{ name: string }>();
  if (!body.name) return c.json({ error: "Name required" }, 400);

  const storyDir = safePath(body.name);
  if (!storyDir) return c.json({ error: "Invalid name" }, 400);

  try {
    await fs.cp(path.join(TEMPLATES_DIR, "story"), storyDir, { recursive: true });
    return c.json({ ok: true });
  } catch {
    return c.json({ error: "Failed to create story" }, 500);
  }
});

serve({ fetch: app.fetch, port: 3001 }, (info) => {
  console.log(`Lorekeeper API running on http://localhost:${info.port}`);
});
