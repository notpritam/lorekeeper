import { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import Editor from "./components/Editor";
import AiPanel from "./components/AiPanel";
import CreateModal from "./components/CreateModal";
import ReaderMode from "./components/ReaderMode";
import ImageGallery from "./components/ImageGallery";
import ResizeHandle from "./components/ResizeHandle";
import { ThemeProvider } from "./lib/theme";
import {
  fetchStories,
  fetchTree,
  fetchFile,
  saveFile,
  createScene,
  createCharacter,
  createStory,
} from "./lib/api";
import type { FileNode } from "./lib/types";

type ModalType = "scene" | "character" | "story" | null;

const MIN_PANEL = 180;
const MAX_PANEL = 500;
const DEFAULT_SIDEBAR = 264;
const DEFAULT_AI = 320;

function clampWidth(w: number): number {
  return Math.max(MIN_PANEL, Math.min(MAX_PANEL, w));
}

export default function App() {
  const [stories, setStories] = useState<string[]>([]);
  const [selectedStory, setSelectedStory] = useState<string | null>(null);
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState("");
  const [modalType, setModalType] = useState<ModalType>(null);
  const [readerOpen, setReaderOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR);
  const [aiWidth, setAiWidth] = useState(DEFAULT_AI);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [aiCollapsed, setAiCollapsed] = useState(false);

  const loadStories = useCallback(async () => {
    const s = await fetchStories();
    setStories(s);
    return s;
  }, []);

  const loadTree = useCallback(async (story: string) => {
    const tree = await fetchTree(story);
    setFileTree(tree);
  }, []);

  useEffect(() => {
    loadStories().then((s) => {
      if (s.length > 0 && !selectedStory) {
        setSelectedStory(s[0]);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    loadTree(selectedStory);
    setSelectedFile(null);
    setFileContent("");
  }, [selectedStory, loadTree]);

  const handleSelectFile = useCallback(
    async (path: string) => {
      if (!selectedStory) return;
      setSelectedFile(path);
      const content = await fetchFile(`${selectedStory}/${path}`);
      setFileContent(content);
    },
    [selectedStory]
  );

  const handleSave = useCallback(
    async (content: string) => {
      if (!selectedStory || !selectedFile) return;
      await saveFile(`${selectedStory}/${selectedFile}`, content);
      setFileContent(content);
    },
    [selectedStory, selectedFile]
  );

  const handleCreateScene = useCallback(
    async (slug: string) => {
      if (!selectedStory) return;
      await createScene(selectedStory, slug);
      setModalType(null);
      await loadTree(selectedStory);
    },
    [selectedStory, loadTree]
  );

  const handleCreateCharacter = useCallback(
    async (name: string) => {
      if (!selectedStory) return;
      await createCharacter(selectedStory, name);
      setModalType(null);
      await loadTree(selectedStory);
    },
    [selectedStory, loadTree]
  );

  const handleCreateStory = useCallback(
    async (name: string) => {
      await createStory(name);
      setModalType(null);
      const s = await loadStories();
      setSelectedStory(name);
    },
    [loadStories]
  );

  const handleModalConfirm = useCallback(
    (value: string) => {
      if (modalType === "scene") handleCreateScene(value);
      else if (modalType === "character") handleCreateCharacter(value);
      else if (modalType === "story") handleCreateStory(value);
    },
    [modalType, handleCreateScene, handleCreateCharacter, handleCreateStory]
  );

  const currentScene = selectedFile?.match(/scenes\/(s\d+-[^/]+)/)?.[1] || undefined;

  if (readerOpen && selectedStory) {
    return (
      <ThemeProvider>
        <ReaderMode story={selectedStory} onClose={() => setReaderOpen(false)} />
      </ThemeProvider>
    );
  }

  if (galleryOpen && selectedStory) {
    return (
      <ThemeProvider>
        <ImageGallery
          story={selectedStory}
          scene={currentScene}
          onClose={() => setGalleryOpen(false)}
        />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden bg-[var(--bg-primary)]">
        <Sidebar
          stories={stories}
          selectedStory={selectedStory}
          fileTree={fileTree}
          selectedFile={selectedFile}
          width={sidebarWidth}
          collapsed={sidebarCollapsed}
          onSelectStory={setSelectedStory}
          onSelectFile={handleSelectFile}
          onCreateScene={() => setModalType("scene")}
          onCreateCharacter={() => setModalType("character")}
          onCreateStory={() => setModalType("story")}
          onOpenReader={() => setReaderOpen(true)}
          onOpenGallery={() => setGalleryOpen(true)}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />
        {!sidebarCollapsed && (
          <ResizeHandle
            side="left"
            onResize={(delta) => setSidebarWidth((w) => clampWidth(w + delta))}
          />
        )}
        <Editor
          filePath={selectedFile}
          content={fileContent}
          onSave={handleSave}
        />
        {!aiCollapsed && (
          <ResizeHandle
            side="right"
            onResize={(delta) => setAiWidth((w) => clampWidth(w + delta))}
          />
        )}
        <AiPanel
          filePath={selectedFile}
          story={selectedStory}
          width={aiWidth}
          collapsed={aiCollapsed}
          onRefreshTree={() => selectedStory && loadTree(selectedStory)}
          onToggleCollapse={() => setAiCollapsed((c) => !c)}
        />

        {modalType && (
          <CreateModal
            type={modalType}
            onConfirm={handleModalConfirm}
            onCancel={() => setModalType(null)}
          />
        )}
      </div>
    </ThemeProvider>
  );
}
