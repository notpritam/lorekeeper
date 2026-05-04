import { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import Editor from "./components/Editor";
import AiPanel from "./components/AiPanel";
import { fetchStories, fetchTree, fetchFile, saveFile } from "./lib/api";
import type { FileNode } from "./lib/types";

export default function App() {
  const [stories, setStories] = useState<string[]>([]);
  const [selectedStory, setSelectedStory] = useState<string | null>(null);
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState("");

  useEffect(() => {
    fetchStories().then((s) => {
      setStories(s);
      if (s.length > 0 && !selectedStory) {
        setSelectedStory(s[0]);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    fetchTree(selectedStory).then(setFileTree);
    setSelectedFile(null);
    setFileContent("");
  }, [selectedStory]);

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

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        stories={stories}
        selectedStory={selectedStory}
        fileTree={fileTree}
        selectedFile={selectedFile}
        onSelectStory={setSelectedStory}
        onSelectFile={handleSelectFile}
      />
      <Editor
        filePath={selectedFile}
        content={fileContent}
        onSave={handleSave}
      />
      <AiPanel filePath={selectedFile} />
    </div>
  );
}
