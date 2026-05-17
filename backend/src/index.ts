import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { stream } from "hono/streaming";
import { spawn } from "node:child_process";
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

app.post("/api/scene", async (c) => {
  const body = await c.req.json<{ story: string; slug: string }>();
  if (!body.story || !body.slug) return c.json({ error: "Story and slug required" }, 400);

  const storyDir = safePath(body.story);
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scenesDir = path.join(storyDir, "scenes");
  let nextNum = 1;
  try {
    const existing = await fs.readdir(scenesDir);
    const sceneNums = existing
      .filter((d) => d.startsWith("s") && d !== "_template")
      .map((d) => parseInt(d.split("-")[0].slice(1), 10))
      .filter((n) => !isNaN(n));
    if (sceneNums.length > 0) nextNum = Math.max(...sceneNums) + 1;
  } catch {}

  const padded = String(nextNum).padStart(2, "0");
  const sceneName = `s${padded}-${body.slug}`;
  const templateDir = path.join(storyDir, "scenes", "_template");
  const destDir = path.join(scenesDir, sceneName);

  try {
    await fs.cp(templateDir, destDir, { recursive: true });
    return c.json({ ok: true, name: sceneName });
  } catch {
    const globalTemplate = path.join(TEMPLATES_DIR, "story", "scenes", "_template");
    try {
      await fs.cp(globalTemplate, destDir, { recursive: true });
      return c.json({ ok: true, name: sceneName });
    } catch {
      return c.json({ error: "Failed to create scene" }, 500);
    }
  }
});

app.post("/api/character", async (c) => {
  const body = await c.req.json<{ story: string; name: string }>();
  if (!body.story || !body.name) return c.json({ error: "Story and name required" }, 400);

  const storyDir = safePath(body.story);
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const slug = body.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  const templateDir = path.join(storyDir, "characters", "_template");
  const destDir = path.join(storyDir, "characters", slug);

  try {
    await fs.cp(templateDir, destDir, { recursive: true });
    return c.json({ ok: true, name: slug });
  } catch {
    const globalTemplate = path.join(TEMPLATES_DIR, "story", "characters", "_template");
    try {
      await fs.cp(globalTemplate, destDir, { recursive: true });
      return c.json({ ok: true, name: slug });
    } catch {
      return c.json({ error: "Failed to create character" }, 500);
    }
  }
});

interface ReaderChapter {
  scene: string;
  title: string;
  content: string;
  wordCount: number;
  readTime: number;
  hasCover: boolean;
}

app.get("/api/reader/:story", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scenesDir = path.join(storyDir, "scenes");
  let sceneFolders: string[];
  try {
    const entries = await fs.readdir(scenesDir);
    sceneFolders = entries
      .filter((d) => d.startsWith("s") && d !== "_template")
      .sort();
  } catch {
    sceneFolders = [];
  }

  const chapters: ReaderChapter[] = [];
  for (const folder of sceneFolders) {
    const draftPath = path.join(scenesDir, folder, "draft.md");
    try {
      const raw = await fs.readFile(draftPath, "utf-8");
      const content = raw.replace(/^---\n[\s\S]*?\n---\n*/, "");
      const trimmed = content.replace(/^#\s+Scene\s+\d+\s*—\s*Draft\s*\n+---?\n*/i, "").trim();
      if (trimmed.length < 10) continue;

      const titleMatch = trimmed.match(/^#\s+(.+)/m);
      const title = titleMatch
        ? titleMatch[1].replace(/^Scene\s+\d+\s*—\s*/, "")
        : folder.replace(/^s\d+-/, "").replace(/-/g, " ");

      const wordCount = trimmed.split(/\s+/).length;
      const readTime = Math.max(1, Math.ceil(wordCount / 238));

      let hasCover = false;
      const coverExts = ["png", "jpg", "jpeg", "webp"];
      for (const ext of coverExts) {
        try {
          await fs.access(path.join(scenesDir, folder, `cover.${ext}`));
          hasCover = true;
          break;
        } catch {}
      }

      chapters.push({ scene: folder, title, content: trimmed, wordCount, readTime, hasCover });
    } catch {
      continue;
    }
  }

  let storyTitle = "";
  try {
    const storyMd = await fs.readFile(path.join(storyDir, "story.md"), "utf-8");
    const titleMatch = storyMd.match(/^#\s+(.+)/m);
    if (titleMatch) storyTitle = titleMatch[1];
  } catch {}

  return c.json({ title: storyTitle, chapters });
});

app.post("/api/reader/:story/cover/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const scenePath = path.join(storyDir, "scenes", scene);

  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") return c.json({ error: "No file" }, 400);

  const ext = file.name?.split(".").pop()?.toLowerCase() || "png";
  if (!["png", "jpg", "jpeg", "webp"].includes(ext)) return c.json({ error: "Invalid type" }, 400);

  // Remove old cover if exists
  for (const e of ["png", "jpg", "jpeg", "webp"]) {
    try { await fs.unlink(path.join(scenePath, `cover.${e}`)); } catch {}
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(scenePath, `cover.${ext}`), buffer);
  return c.json({ ok: true });
});

app.get("/api/reader/:story/cover/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const scenePath = path.join(storyDir, "scenes", scene);
  const coverExts = ["png", "jpg", "jpeg", "webp"];
  const mimeTypes: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
  };

  for (const ext of coverExts) {
    const coverPath = path.join(scenePath, `cover.${ext}`);
    try {
      const data = await fs.readFile(coverPath);
      return new Response(data, {
        headers: { "Content-Type": mimeTypes[ext], "Cache-Control": "public, max-age=3600" },
      });
    } catch {}
  }

  return c.json({ error: "No cover found" }, 404);
});

interface Annotation {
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

app.get("/api/reader/:story/annotations", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const annotationsFile = path.join(storyDir, ".annotations.json");
  try {
    const data = await fs.readFile(annotationsFile, "utf-8");
    return c.json(JSON.parse(data));
  } catch {
    return c.json([]);
  }
});

app.put("/api/reader/:story/annotations", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const body = await c.req.json<Annotation[]>();
  const annotationsFile = path.join(storyDir, ".annotations.json");
  await fs.writeFile(annotationsFile, JSON.stringify(body, null, 2), "utf-8");
  return c.json({ ok: true });
});

const chatSessions = new Map<string, string>();

app.post("/api/chat", async (c) => {
  const body = await c.req.json<{ story: string; message: string }>();
  if (!body.story || !body.message)
    return c.json({ error: "Story and message required" }, 400);

  const storyDir = safePath(body.story);
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const projectRoot = path.resolve(__dirname, "../..");
  const sessionId = chatSessions.get(body.story);

  const outputArgs = [
    "--output-format",
    "stream-json",
    "--verbose",
    "--include-partial-messages",
    "--dangerously-skip-permissions",
    "--max-budget-usd",
    "2",
  ];

  const args = sessionId
    ? ["-p", body.message, "--resume", sessionId, ...outputArgs]
    : [
        "-p",
        body.message,
        "--model",
        "sonnet",
        "--append-system-prompt",
        `You are a story writing assistant. Working on story: "${body.story}". ` +
          `All story files are in stories/${body.story}/. ` +
          `Follow the CLAUDE.md instructions for creating scenes, characters, ` +
          `updating consistency files, and maintaining narrative coherence. ` +
          `Check feedback/notes.md if it exists for user notes and feedback.`,
        ...outputArgs,
      ];

  return stream(c, async (s) => {
    const proc = spawn("claude", args, {
      cwd: projectRoot,
      env: { ...process.env, FORCE_COLOR: "0" },
    });

    s.onAbort(() => {
      proc.kill("SIGTERM");
    });

    let buf = "";

    const writeLine = async (data: Record<string, unknown>) => {
      await s.write(JSON.stringify(data) + "\n");
    };

    const processLine = async (line: string) => {
      try {
        const ev = JSON.parse(line);

        if (ev.type === "system" && ev.subtype === "init" && ev.session_id) {
          chatSessions.set(body.story, ev.session_id);
          await writeLine({ type: "session", sessionId: ev.session_id });
          return;
        }

        if (ev.type === "stream_event" && ev.event) {
          const se = ev.event;

          if (
            se.type === "content_block_delta" &&
            se.delta?.type === "text_delta"
          ) {
            await writeLine({ type: "text", content: se.delta.text });
            return;
          }

          if (
            se.type === "content_block_start" &&
            se.content_block?.type === "tool_use"
          ) {
            await writeLine({
              type: "tool_start",
              tool: se.content_block.name,
              id: se.content_block.id,
            });
            return;
          }

          if (
            se.type === "content_block_delta" &&
            se.delta?.type === "input_json_delta"
          ) {
            await writeLine({
              type: "tool_delta",
              content: se.delta.partial_json,
            });
            return;
          }
        }

        if (ev.type === "assistant" && ev.message?.content) {
          for (const block of ev.message.content) {
            if (block.type === "text") {
              await writeLine({ type: "text", content: block.text });
            }
            if (block.type === "tool_use") {
              await writeLine({
                type: "tool_start",
                tool: block.name,
                input: block.input,
              });
            }
          }
          return;
        }

        if (ev.type === "result") {
          if (ev.session_id) chatSessions.set(body.story, ev.session_id);
          await writeLine({
            type: "result",
            sessionId: ev.session_id,
            cost: ev.cost_usd,
          });
        }
      } catch {
        /* skip unparseable lines */
      }
    };

    proc.stdout.on("data", (chunk: Buffer) => {
      buf += chunk.toString();
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        if (line.trim()) processLine(line);
      }
    });

    await new Promise<void>((resolve) => {
      proc.on("close", async (code) => {
        if (buf.trim()) await processLine(buf);
        await writeLine({ type: "done", code });
        resolve();
      });
    });
  });
});

app.post("/api/feedback/:story", async (c) => {
  const story = c.req.param("story");
  const storyDir = safePath(story);
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const body = await c.req.json<{ content: string }>();
  if (!body.content?.trim()) return c.json({ error: "Content required" }, 400);

  const feedbackDir = path.join(storyDir, "feedback");
  const feedbackFile = path.join(feedbackDir, "notes.md");
  await fs.mkdir(feedbackDir, { recursive: true });

  const timestamp = new Date().toISOString().replace("T", " ").split(".")[0];
  const entry = `\n## ${timestamp}\n\n${body.content.trim()}\n`;

  try {
    const existing = await fs.readFile(feedbackFile, "utf-8");
    await fs.writeFile(feedbackFile, existing + entry, "utf-8");
  } catch {
    await fs.writeFile(feedbackFile, `# Story Feedback\n${entry}`, "utf-8");
  }

  return c.json({ ok: true });
});

app.get("/api/feedback/:story", async (c) => {
  const story = c.req.param("story");
  const storyDir = safePath(story);
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  try {
    const content = await fs.readFile(
      path.join(storyDir, "feedback", "notes.md"),
      "utf-8"
    );
    return c.json({ content });
  } catch {
    return c.json({ content: "" });
  }
});

// --- Storyboard Panels Parser ---

interface PanelInfo {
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

function parseVisuals(content: string): PanelInfo[] {
  const panels: PanelInfo[] = [];
  let currentPage = 0;
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const pageMatch = lines[i].match(/^## Page (\d+)(?:-\d+)?/);
    if (pageMatch) {
      currentPage = parseInt(pageMatch[1], 10);
      continue;
    }

    const panelMatch = lines[i].match(/^### Panel ([\d.]+)\s*—\s*(.+?)(?:\s*\(([^)]+)\))?\s*$/);
    if (panelMatch) {
      const panelPage = parseInt(panelMatch[1].split(".")[0], 10);
      const panel: PanelInfo = {
        id: panelMatch[1],
        page: panelPage,
        panelNum: panelMatch[1],
        beatName: panelMatch[2].trim(),
        size: panelMatch[3]?.trim() || "",
      };

      for (let j = i + 1; j < lines.length && j < i + 40; j++) {
        if (lines[j].startsWith("### Panel") || lines[j].startsWith("## Page")) break;

        if (lines[j].startsWith("- **Shot**:")) panel.shot = lines[j].replace("- **Shot**:", "").trim();
        if (lines[j].startsWith("- **Characters**:")) panel.characters = lines[j].replace("- **Characters**:", "").trim();
        if (lines[j].startsWith("- **Key detail**:")) panel.keyDetail = lines[j].replace("- **Key detail**:", "").trim();

        if (lines[j].startsWith("**Full prompt:**") && j + 1 < lines.length) {
          const promptLine = lines[j + 1];
          if (promptLine.startsWith(">")) panel.prompt = promptLine.slice(1).trim();
        }
        if (lines[j].startsWith("**Narration:**") && j + 1 < lines.length) {
          const narLine = lines[j + 1];
          if (narLine.startsWith(">")) panel.narration = narLine.slice(1).trim();
        }
        if (lines[j].startsWith("**Dialogue:**") && j + 1 < lines.length) {
          const diaLine = lines[j + 1];
          if (diaLine.startsWith(">")) panel.dialogue = diaLine.slice(1).trim();
        }
        if (lines[j].startsWith("**SFX:**") && j + 1 < lines.length) {
          const sfxLine = lines[j + 1];
          if (sfxLine.startsWith(">")) panel.sfx = sfxLine.slice(1).trim();
        }
      }

      panels.push(panel);
    }
  }

  return panels;
}

app.get("/api/storyboard/:story/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const visualsPath = path.join(storyDir, "scenes", scene, "visuals.md");

  try {
    const content = await fs.readFile(visualsPath, "utf-8");
    const panels = parseVisuals(content);
    return c.json({ scene, panels });
  } catch {
    return c.json({ scene, panels: [] });
  }
});

app.get("/api/manga/:story/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const visualsPath = path.join(storyDir, "scenes", scene, "visuals.md");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");

  let panels: PanelInfo[] = [];
  try {
    const content = await fs.readFile(visualsPath, "utf-8");
    panels = parseVisuals(content);
  } catch {}

  let imageManifest: Record<string, Partial<ImageMeta>> = {};
  try {
    const raw = await fs.readFile(path.join(panelsDir, "manifest.json"), "utf-8");
    imageManifest = JSON.parse(raw);
  } catch {}

  // Build panel-to-image map and page-level image map
  const panelImages: Record<string, string> = {};
  const pageImages: Record<number, string> = {};
  for (const [filename, meta] of Object.entries(imageManifest)) {
    if (meta.panel) {
      const pageMatch = meta.panel.match(/^page-(\d+)$/);
      if (pageMatch) {
        pageImages[Number(pageMatch[1])] = filename;
      } else {
        panelImages[meta.panel] = filename;
      }
    }
  }

  const mangaPages = panels.map((p) => ({
    ...p,
    imageUrl: panelImages[p.id]
      ? `/api/images/${c.req.param("story")}/scenes/${scene}/${panelImages[p.id]}`
      : null,
  }));

  // Build page image URLs
  const pageImageUrls: Record<number, string> = {};
  for (const [page, filename] of Object.entries(pageImages)) {
    pageImageUrls[Number(page)] = `/api/images/${c.req.param("story")}/scenes/${scene}/${filename}`;
  }

  return c.json({ scene, panels: mangaPages, pageImages: pageImageUrls });
});

app.get("/api/storyboard/:story", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scenesDir = path.join(storyDir, "scenes");
  try {
    const entries = await fs.readdir(scenesDir);
    const scenes = entries
      .filter((d) => d.startsWith("s") && d !== "_template")
      .sort();

    const result: { scene: string; hasVisuals: boolean; panelCount: number }[] = [];
    for (const scene of scenes) {
      const visualsPath = path.join(scenesDir, scene, "visuals.md");
      try {
        const content = await fs.readFile(visualsPath, "utf-8");
        const panels = parseVisuals(content);
        result.push({ scene, hasVisuals: true, panelCount: panels.length });
      } catch {
        result.push({ scene, hasVisuals: false, panelCount: 0 });
      }
    }
    return c.json(result);
  } catch {
    return c.json([]);
  }
});

// --- Character & World Listings ---

app.get("/api/gallery/:story/characters", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const charsDir = path.join(storyDir, "characters");
  try {
    const entries = await fs.readdir(charsDir, { withFileTypes: true });
    const characters: { name: string; imageCount: number }[] = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name === "_template" || entry.name.startsWith(".")) continue;
      const imagesDir = path.join(charsDir, entry.name, "images");
      let count = 0;
      try {
        const files = await fs.readdir(imagesDir);
        count = files.filter((f) => {
          const ext = f.split(".").pop()?.toLowerCase() || "";
          return IMAGE_EXTS.has(ext);
        }).length;
      } catch {}
      characters.push({ name: entry.name, imageCount: count });
    }
    return c.json(characters);
  } catch {
    return c.json([]);
  }
});

app.get("/api/gallery/:story/characters/:character", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const character = c.req.param("character");
  const imagesDir = path.join(storyDir, "characters", character, "images");
  const images = await listImages(imagesDir);
  return c.json(images);
});

app.post("/api/gallery/:story/characters/:character", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const character = c.req.param("character");
  const imagesDir = path.join(storyDir, "characters", character, "images");
  await fs.mkdir(imagesDir, { recursive: true });

  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") return c.json({ error: "No file" }, 400);

  const ext = file.name?.split(".").pop()?.toLowerCase() || "png";
  if (!IMAGE_EXTS.has(ext)) return c.json({ error: "Invalid type" }, 400);

  const filename = (body["filename"] as string) || file.name || `${character}-${Date.now()}.${ext}`;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(imagesDir, safeName), buffer);

  const label = (body["label"] as string) || undefined;
  await updateManifest(imagesDir, safeName, { label, uploadedAt: new Date().toISOString() });
  return c.json({ ok: true, filename: safeName });
});

app.delete("/api/gallery/:story/characters/:character/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const character = c.req.param("character");
  const filename = c.req.param("filename");
  const imagesDir = path.join(storyDir, "characters", character, "images");
  try {
    await fs.unlink(path.join(imagesDir, filename));
    await removeFromManifest(imagesDir, filename);
    return c.json({ ok: true });
  } catch { return c.json({ error: "Not found" }, 404); }
});

app.get("/api/gallery/:story/characters/:character/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const character = c.req.param("character");
  const filename = c.req.param("filename");
  const filePath = path.join(storyDir, "characters", character, "images", filename);
  try {
    const data = await fs.readFile(filePath);
    const ext = filename.split(".").pop()?.toLowerCase() || "png";
    return new Response(data, {
      headers: { "Content-Type": MIME_TYPES[ext] || "application/octet-stream", "Cache-Control": "public, max-age=3600" },
    });
  } catch { return c.json({ error: "Not found" }, 404); }
});

// World images (locations, factions, general)
app.get("/api/gallery/:story/world", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const worldDir = path.join(storyDir, "world");
  const categories: { name: string; imageCount: number }[] = [];

  for (const sub of ["locations", "factions", "general"]) {
    const imagesDir = path.join(worldDir, sub, "images");
    let count = 0;
    try {
      const files = await fs.readdir(imagesDir);
      count = files.filter((f) => IMAGE_EXTS.has(f.split(".").pop()?.toLowerCase() || "")).length;
    } catch {}
    categories.push({ name: sub, imageCount: count });
  }

  // Also check for subdirectories in locations/factions
  for (const sub of ["locations", "factions"]) {
    const subDir = path.join(worldDir, sub);
    try {
      const entries = await fs.readdir(subDir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name === "images" || entry.name.startsWith(".")) continue;
        const imagesDir = path.join(subDir, entry.name, "images");
        let count = 0;
        try {
          const files = await fs.readdir(imagesDir);
          count = files.filter((f) => IMAGE_EXTS.has(f.split(".").pop()?.toLowerCase() || "")).length;
        } catch {}
        if (count > 0 || true) categories.push({ name: `${sub}/${entry.name}`, imageCount: count });
      }
    } catch {}
  }

  return c.json(categories);
});

app.get("/api/gallery/:story/world/:category{.+}", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const category = c.req.param("category");

  // Check if it's a direct image serve (has image extension)
  const ext = category.split(".").pop()?.toLowerCase() || "";
  if (IMAGE_EXTS.has(ext)) {
    // This is an image serve request: /api/gallery/:story/world/locations/threshold/images/filename.png
    const parts = category.split("/");
    const filename = parts.pop()!;
    parts.pop(); // remove "images"
    const catPath = parts.join("/");
    const filePath = path.join(storyDir, "world", catPath, "images", filename);
    try {
      const data = await fs.readFile(filePath);
      return new Response(data, {
        headers: { "Content-Type": MIME_TYPES[ext] || "application/octet-stream", "Cache-Control": "public, max-age=3600" },
      });
    } catch { return c.json({ error: "Not found" }, 404); }
  }

  const imagesDir = path.join(storyDir, "world", category, "images");
  const images = await listImages(imagesDir);
  return c.json(images);
});

app.post("/api/gallery/:story/world/:category{.+}", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const category = c.req.param("category");
  const imagesDir = path.join(storyDir, "world", category, "images");
  await fs.mkdir(imagesDir, { recursive: true });

  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") return c.json({ error: "No file" }, 400);

  const ext = file.name?.split(".").pop()?.toLowerCase() || "png";
  if (!IMAGE_EXTS.has(ext)) return c.json({ error: "Invalid type" }, 400);

  const filename = (body["filename"] as string) || file.name || `world-${Date.now()}.${ext}`;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(imagesDir, safeName), buffer);

  const label = (body["label"] as string) || undefined;
  await updateManifest(imagesDir, safeName, { label, uploadedAt: new Date().toISOString() });
  return c.json({ ok: true, filename: safeName });
});

app.delete("/api/gallery/:story/world/:category{.+}/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);
  const category = c.req.param("category");
  const filename = c.req.param("filename");
  const imagesDir = path.join(storyDir, "world", category, "images");
  try {
    await fs.unlink(path.join(imagesDir, filename));
    await removeFromManifest(imagesDir, filename);
    return c.json({ ok: true });
  } catch { return c.json({ error: "Not found" }, 404); }
});

// --- Image Management ---

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "webp", "gif"]);
const MIME_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

interface ImageMeta {
  filename: string;
  panel?: string;
  page?: number;
  label?: string;
  uploadedAt: string;
}

async function listImages(dir: string): Promise<ImageMeta[]> {
  try {
    await fs.mkdir(dir, { recursive: true });
    const entries = await fs.readdir(dir);
    const images = entries.filter((f) => {
      const ext = f.split(".").pop()?.toLowerCase() || "";
      return IMAGE_EXTS.has(ext);
    });

    let manifest: Record<string, Partial<ImageMeta>> = {};
    try {
      const raw = await fs.readFile(path.join(dir, "manifest.json"), "utf-8");
      manifest = JSON.parse(raw);
    } catch {}

    return images.map((filename) => ({
      filename,
      panel: manifest[filename]?.panel,
      page: manifest[filename]?.page,
      label: manifest[filename]?.label,
      uploadedAt: manifest[filename]?.uploadedAt || "",
    }));
  } catch {
    return [];
  }
}

async function updateManifest(
  dir: string,
  filename: string,
  meta: Partial<ImageMeta>
): Promise<void> {
  const manifestPath = path.join(dir, "manifest.json");
  let manifest: Record<string, Partial<ImageMeta>> = {};
  try {
    const raw = await fs.readFile(manifestPath, "utf-8");
    manifest = JSON.parse(raw);
  } catch {}
  manifest[filename] = { ...manifest[filename], ...meta };
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
}

async function removeFromManifest(dir: string, filename: string): Promise<void> {
  const manifestPath = path.join(dir, "manifest.json");
  try {
    const raw = await fs.readFile(manifestPath, "utf-8");
    const manifest = JSON.parse(raw);
    delete manifest[filename];
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
  } catch {}
}

// List scene panel images
app.get("/api/images/:story/scenes/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");
  const images = await listImages(panelsDir);
  return c.json(images);
});

// Upload image to scene panels
app.post("/api/images/:story/scenes/:scene", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");
  await fs.mkdir(panelsDir, { recursive: true });

  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") {
    return c.json({ error: "No file uploaded" }, 400);
  }

  const ext = file.name?.split(".").pop()?.toLowerCase() || "png";
  if (!IMAGE_EXTS.has(ext)) {
    return c.json({ error: "Invalid image type" }, 400);
  }

  const filename = (body["filename"] as string) || file.name || `panel-${Date.now()}.${ext}`;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const filePath = path.join(panelsDir, safeName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  const panel = (body["panel"] as string) || undefined;
  const page = body["page"] ? parseInt(body["page"] as string, 10) : undefined;
  const label = (body["label"] as string) || undefined;

  await updateManifest(panelsDir, safeName, {
    panel,
    page,
    label,
    uploadedAt: new Date().toISOString(),
  });

  return c.json({ ok: true, filename: safeName });
});

// Unlink image from panel (keep file, remove panel association)
app.post("/api/images/:story/scenes/:scene/:filename/unlink", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const filename = c.req.param("filename");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");

  const manifestPath = path.join(panelsDir, "manifest.json");
  try {
    const raw = await fs.readFile(manifestPath, "utf-8");
    const manifest = JSON.parse(raw);
    if (manifest[filename]) {
      delete manifest[filename].panel;
      delete manifest[filename].page;
      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
    }
    return c.json({ ok: true });
  } catch {
    return c.json({ error: "Manifest not found" }, 404);
  }
});

// Update panel image metadata (link to panel)
app.patch("/api/images/:story/scenes/:scene/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const filename = c.req.param("filename");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");

  const body = await c.req.json<Partial<ImageMeta>>();
  await updateManifest(panelsDir, filename, body);
  return c.json({ ok: true });
});

// Delete scene panel image
app.delete("/api/images/:story/scenes/:scene/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const filename = c.req.param("filename");
  const panelsDir = path.join(storyDir, "scenes", scene, "panels");

  try {
    await fs.unlink(path.join(panelsDir, filename));
    await removeFromManifest(panelsDir, filename);
    return c.json({ ok: true });
  } catch {
    return c.json({ error: "File not found" }, 404);
  }
});

// Serve scene panel image
app.get("/api/images/:story/scenes/:scene/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const scene = c.req.param("scene");
  const filename = c.req.param("filename");
  const filePath = path.join(storyDir, "scenes", scene, "panels", filename);

  try {
    const data = await fs.readFile(filePath);
    const ext = filename.split(".").pop()?.toLowerCase() || "png";
    return new Response(data, {
      headers: {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return c.json({ error: "Image not found" }, 404);
  }
});

// List reference images
app.get("/api/images/:story/references", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const refsDir = path.join(storyDir, "visual-bible", "reference-images");
  const images = await listImages(refsDir);
  return c.json(images);
});

// Upload reference image
app.post("/api/images/:story/references", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const refsDir = path.join(storyDir, "visual-bible", "reference-images");
  await fs.mkdir(refsDir, { recursive: true });

  const body = await c.req.parseBody();
  const file = body["file"];
  if (!file || typeof file === "string") {
    return c.json({ error: "No file uploaded" }, 400);
  }

  const ext = file.name?.split(".").pop()?.toLowerCase() || "png";
  if (!IMAGE_EXTS.has(ext)) {
    return c.json({ error: "Invalid image type" }, 400);
  }

  const filename = (body["filename"] as string) || file.name || `ref-${Date.now()}.${ext}`;
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const filePath = path.join(refsDir, safeName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  const label = (body["label"] as string) || undefined;
  const category = (body["category"] as string) || undefined;

  await updateManifest(refsDir, safeName, {
    label,
    panel: category,
    uploadedAt: new Date().toISOString(),
  });

  return c.json({ ok: true, filename: safeName });
});

// Update reference image metadata
app.patch("/api/images/:story/references/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const filename = c.req.param("filename");
  const refsDir = path.join(storyDir, "visual-bible", "reference-images");

  const body = await c.req.json<Partial<ImageMeta>>();
  await updateManifest(refsDir, filename, body);
  return c.json({ ok: true });
});

// Delete reference image
app.delete("/api/images/:story/references/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const filename = c.req.param("filename");
  const refsDir = path.join(storyDir, "visual-bible", "reference-images");

  try {
    await fs.unlink(path.join(refsDir, filename));
    await removeFromManifest(refsDir, filename);
    return c.json({ ok: true });
  } catch {
    return c.json({ error: "File not found" }, 404);
  }
});

// Serve reference image
app.get("/api/images/:story/references/:filename", async (c) => {
  const storyDir = safePath(c.req.param("story"));
  if (!storyDir) return c.json({ error: "Invalid story" }, 400);

  const filename = c.req.param("filename");
  const filePath = path.join(
    storyDir,
    "visual-bible",
    "reference-images",
    filename
  );

  try {
    const data = await fs.readFile(filePath);
    const ext = filename.split(".").pop()?.toLowerCase() || "png";
    return new Response(data, {
      headers: {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return c.json({ error: "Image not found" }, 404);
  }
});

serve({ fetch: app.fetch, port: 3001 }, (info) => {
  console.log(`Lorekeeper API running on http://localhost:${info.port}`);
});
