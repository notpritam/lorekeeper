import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORIES_DIR = path.resolve(__dirname, "../../stories");
const TEST_STORY = "__test-story__";
const TEST_STORY_DIR = path.join(STORIES_DIR, TEST_STORY);

const BASE = "http://localhost:3001/api";

describe("Lorekeeper API", () => {
  beforeAll(async () => {
    await fs.mkdir(path.join(TEST_STORY_DIR, "characters/test-char"), { recursive: true });
    await fs.writeFile(
      path.join(TEST_STORY_DIR, "story.md"),
      "# Test Story\n\nA test premise."
    );
    await fs.writeFile(
      path.join(TEST_STORY_DIR, "characters/test-char/profile.md"),
      "# Test Character\n\nA test profile."
    );
  });

  afterAll(async () => {
    await fs.rm(TEST_STORY_DIR, { recursive: true, force: true });
  });

  it("GET /api/stories returns story list including test story", async () => {
    const res = await fetch(`${BASE}/stories`);
    const stories: string[] = await res.json();
    expect(res.status).toBe(200);
    expect(stories).toContain(TEST_STORY);
  });

  it("GET /api/tree/:story returns file tree", async () => {
    const res = await fetch(`${BASE}/tree/${TEST_STORY}`);
    const tree = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(tree)).toBe(true);

    const storyFile = tree.find((n: { name: string }) => n.name === "story.md");
    expect(storyFile).toBeDefined();
    expect(storyFile.type).toBe("file");

    const charsDir = tree.find((n: { name: string }) => n.name === "characters");
    expect(charsDir).toBeDefined();
    expect(charsDir.type).toBe("directory");
    expect(charsDir.children.length).toBeGreaterThan(0);
  });

  it("GET /api/tree/:story excludes _template directories", async () => {
    await fs.mkdir(path.join(TEST_STORY_DIR, "_template"), { recursive: true });
    await fs.writeFile(path.join(TEST_STORY_DIR, "_template/test.md"), "template");

    const res = await fetch(`${BASE}/tree/${TEST_STORY}`);
    const tree = await res.json();
    const templateDir = tree.find((n: { name: string }) => n.name === "_template");
    expect(templateDir).toBeUndefined();
  });

  it("GET /api/file reads file content", async () => {
    const res = await fetch(`${BASE}/file?path=${TEST_STORY}/story.md`);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.content).toContain("# Test Story");
    expect(data.content).toContain("A test premise.");
  });

  it("GET /api/file returns 404 for missing file", async () => {
    const res = await fetch(`${BASE}/file?path=${TEST_STORY}/nonexistent.md`);
    expect(res.status).toBe(404);
  });

  it("GET /api/file returns 400 for path traversal attempt", async () => {
    const res = await fetch(`${BASE}/file?path=../../package.json`);
    expect(res.status).toBe(400);
  });

  it("PUT /api/file saves file content", async () => {
    const newContent = "# Updated Story\n\nUpdated premise.";
    const res = await fetch(`${BASE}/file?path=${TEST_STORY}/story.md`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newContent }),
    });
    expect(res.status).toBe(200);

    const saved = await fs.readFile(path.join(TEST_STORY_DIR, "story.md"), "utf-8");
    expect(saved).toBe(newContent);
  });

  it("PUT /api/file creates parent directories if needed", async () => {
    const res = await fetch(
      `${BASE}/file?path=${TEST_STORY}/world/locations/newplace.md`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "# New Place" }),
      }
    );
    expect(res.status).toBe(200);

    const saved = await fs.readFile(
      path.join(TEST_STORY_DIR, "world/locations/newplace.md"),
      "utf-8"
    );
    expect(saved).toBe("# New Place");
  });

  it("PUT /api/file rejects path traversal", async () => {
    const res = await fetch(`${BASE}/file?path=../../hack.md`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "hacked" }),
    });
    expect(res.status).toBe(400);
  });
});
