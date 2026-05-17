import { useState, useEffect, useCallback, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  fetchReader,
  fetchAnnotations,
  saveAnnotations,
  getCoverUrl,
  fetchMangaPanels,
  uploadSceneCover,
} from "../lib/api";
import type { ReaderData, ReaderChapter, Annotation, MangaPanel, MangaData } from "../lib/api";

const HIGHLIGHT_COLORS = ["#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#a78bfa"];

interface ReaderModeProps {
  story: string;
  onClose: () => void;
}

type ReadMode = "text" | "manga";

export default function ReaderMode({ story, onClose }: ReaderModeProps) {
  const [data, setData] = useState<ReaderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [popover, setPopover] = useState<PopoverState | null>(null);
  const [readMode, setReadMode] = useState<ReadMode>("text");
  const [mangaData, setMangaData] = useState<MangaData>({ panels: [], pageImages: {} });
  const [mangaLoading, setMangaLoading] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchReader(story), fetchAnnotations(story)]).then(
      ([readerData, annots]) => {
        setData(readerData);
        setAnnotations(annots);
        setLoading(false);
      }
    );
  }, [story]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (popover) setPopover(null);
        else onClose();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (e.altKey && data) {
          e.preventDefault();
          setCurrentChapter((c) => Math.min(c + 1, data.chapters.length - 1));
        }
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (e.altKey) {
          e.preventDefault();
          setCurrentChapter((c) => Math.max(c - 1, 0));
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, data, popover]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentChapter]);

  useEffect(() => {
    if (readMode === "manga" && data && data.chapters[currentChapter]) {
      setMangaLoading(true);
      fetchMangaPanels(story, data.chapters[currentChapter].scene).then((result) => {
        setMangaData(result);
        setMangaLoading(false);
      });
    }
  }, [readMode, currentChapter, data, story]);

  const handleCoverUpload = useCallback(
    async (file: File) => {
      if (!data) return;
      const chapter = data.chapters[currentChapter];
      await uploadSceneCover(story, chapter.scene, file);
      const readerData = await fetchReader(story);
      setData(readerData);
    },
    [story, data, currentChapter]
  );

  const persistAnnotations = useCallback(
    (next: Annotation[]) => {
      setAnnotations(next);
      saveAnnotations(story, next);
    },
    [story]
  );

  const addAnnotation = useCallback(
    (annotation: Omit<Annotation, "id" | "createdAt">) => {
      const next: Annotation[] = [
        ...annotations,
        { ...annotation, id: crypto.randomUUID(), createdAt: Date.now() },
      ];
      persistAnnotations(next);
      setPopover(null);
    },
    [annotations, persistAnnotations]
  );

  const removeAnnotation = useCallback(
    (id: string) => {
      persistAnnotations(annotations.filter((a) => a.id !== id));
    },
    [annotations, persistAnnotations]
  );

  const handleTextSelect = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !data) return;

    const text = selection.toString().trim();
    if (!text) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    setPopover({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      selectedText: text,
      chapterScene: data.chapters[currentChapter].scene,
      startOffset: range.startOffset,
      endOffset: range.endOffset,
    });
  }, [data, currentChapter]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-[var(--text-muted)] text-sm tracking-widest uppercase">Loading...</div>
      </div>
    );
  }

  if (!data || data.chapters.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg-primary)] flex flex-col items-center justify-center">
        <p className="text-[var(--text-muted)] text-sm mb-4">No chapters yet</p>
        <button
          onClick={onClose}
          className="text-xs px-4 py-2 border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] transition-colors"
        >
          Back to editor
        </button>
      </div>
    );
  }

  const chapter = data.chapters[currentChapter];
  const chapterAnnotations = annotations.filter(
    (a) => a.chapterScene === chapter.scene
  );
  const bookmarks = annotations.filter((a) => a.type === "bookmark");

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-primary)] text-[var(--text-primary)] flex">
      {/* Sidebar */}
      <ReaderSidebar
        open={sidebarOpen}
        chapters={data.chapters}
        currentChapter={currentChapter}
        bookmarks={bookmarks}
        onSelectChapter={setCurrentChapter}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onClose={onClose}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2 flex-shrink-0 border-b border-[var(--border-subtle)]">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              title="Open sidebar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            </button>
          )}
          <div className="flex-1 flex items-center justify-center gap-1">
            <button
              onClick={() => setReadMode("text")}
              className={`text-[11px] px-3 py-1 rounded transition-colors ${readMode === "text" ? "bg-[var(--bg-active)] text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}
            >
              Text
            </button>
            <button
              onClick={() => setReadMode("manga")}
              className={`text-[11px] px-3 py-1 rounded transition-colors ${readMode === "manga" ? "bg-[var(--bg-active)] text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}
            >
              Manga
            </button>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] tracking-wider uppercase">
            {currentChapter + 1} / {data.chapters.length}
          </span>
        </div>

        {/* Chapter content */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto"
          onMouseUp={readMode === "text" ? handleTextSelect : undefined}
        >
          <ChapterHero
            story={story}
            chapter={chapter}
            index={currentChapter}
            onCoverUpload={handleCoverUpload}
          />

          {readMode === "text" ? (
            <div className="max-w-2xl mx-auto px-6 py-12">
              <div className="prose prose-lg max-w-none leading-relaxed">
                <AnnotatedContent
                  content={chapter.content}
                  annotations={chapterAnnotations}
                  onRemoveAnnotation={removeAnnotation}
                />
              </div>
            </div>
          ) : (
            <MangaView panels={mangaData.panels} pageImages={mangaData.pageImages} loading={mangaLoading} />
          )}

          {/* Chapter navigation */}
          <div className="max-w-2xl mx-auto px-6 pb-16">
            <div className="flex items-center justify-between pt-8 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setCurrentChapter((c) => Math.max(c - 1, 0))}
                disabled={currentChapter === 0}
                className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
              >
                &larr; Previous
              </button>
              <button
                onClick={() =>
                  setCurrentChapter((c) =>
                    Math.min(c + 1, data.chapters.length - 1)
                  )
                }
                disabled={currentChapter === data.chapters.length - 1}
                className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
              >
                Next &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Annotation popover */}
      {popover && (
        <AnnotationPopover
          popover={popover}
          onHighlight={(color) =>
            addAnnotation({
              type: "highlight",
              chapterScene: popover.chapterScene,
              startOffset: popover.startOffset,
              endOffset: popover.endOffset,
              selectedText: popover.selectedText,
              color,
            })
          }
          onBookmark={() =>
            addAnnotation({
              type: "bookmark",
              chapterScene: popover.chapterScene,
              startOffset: popover.startOffset,
              endOffset: popover.endOffset,
              selectedText: popover.selectedText,
            })
          }
          onCopyEdit={(suggestion) =>
            addAnnotation({
              type: "copyedit",
              chapterScene: popover.chapterScene,
              startOffset: popover.startOffset,
              endOffset: popover.endOffset,
              selectedText: popover.selectedText,
              suggestion,
            })
          }
          onClose={() => setPopover(null)}
        />
      )}
    </div>
  );
}

// --- Sub-components ---

interface PopoverState {
  x: number;
  y: number;
  selectedText: string;
  chapterScene: string;
  startOffset: number;
  endOffset: number;
}

function ReaderSidebar({
  open,
  chapters,
  currentChapter,
  bookmarks,
  onSelectChapter,
  onToggle,
  onClose,
}: {
  open: boolean;
  chapters: ReaderChapter[];
  currentChapter: number;
  bookmarks: Annotation[];
  onSelectChapter: (i: number) => void;
  onToggle: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="w-64 flex-shrink-0 border-r border-[var(--border-subtle)] flex flex-col h-full bg-[var(--bg-secondary)]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
        <button
          onClick={onClose}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          &larr; Exit
        </button>
        <button
          onClick={onToggle}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          title="Close sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M11 19l-7-7 7-7M18 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Chapter list */}
      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-4 py-2 text-[10px] text-[var(--text-muted)] tracking-widest uppercase">
          Chapters
        </div>
        {chapters.map((ch, i) => (
          <button
            key={ch.scene}
            onClick={() => onSelectChapter(i)}
            className={`w-full text-left px-4 py-3 transition-colors ${
              i === currentChapter
                ? "bg-[var(--bg-active)]"
                : "hover:bg-[var(--bg-hover)]"
            }`}
          >
            <div className="text-[11px] font-mono text-[var(--text-muted)]">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className={`text-sm mt-0.5 ${i === currentChapter ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}>
              {ch.title}
            </div>
            <div className="text-[10px] mt-1 text-[var(--text-muted)] opacity-60">
              {ch.readTime} min read
            </div>
          </button>
        ))}
      </div>

      {/* Bookmarks section */}
      {bookmarks.length > 0 && (
        <div className="border-t border-[var(--border-subtle)] py-2 max-h-32 overflow-y-auto">
          <div className="px-4 py-2 text-[10px] text-[var(--text-muted)] tracking-widest uppercase">
            Bookmarks
          </div>
          {bookmarks.map((bm) => {
            const chIdx = chapters.findIndex((c) => c.scene === bm.chapterScene);
            return (
              <button
                key={bm.id}
                onClick={() => chIdx >= 0 && onSelectChapter(chIdx)}
                className="w-full text-left px-4 py-1.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors truncate"
              >
                Ch {chIdx + 1}: &quot;{bm.selectedText.slice(0, 30)}...&quot;
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChapterHero({
  story,
  chapter,
  index,
  onCoverUpload,
}: {
  story: string;
  chapter: ReaderChapter;
  index: number;
  onCoverUpload?: (file: File) => void;
}) {
  const [imgError, setImgError] = useState(false);

  const gradients = [
    "from-indigo-950 via-slate-900 to-black",
    "from-rose-950 via-slate-900 to-black",
    "from-emerald-950 via-slate-900 to-black",
    "from-amber-950 via-slate-900 to-black",
    "from-violet-950 via-slate-900 to-black",
  ];

  const gradient = gradients[index % gradients.length];
  const showImage = chapter.hasCover && !imgError;

  return (
    <div className="relative h-[70vh] flex items-center justify-center overflow-hidden">
      {showImage ? (
        <img
          src={getCoverUrl(story, chapter.scene)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className={`absolute inset-0 bg-gradient-to-b ${gradient}`} />
      )}

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 text-center px-8">
        <div className="text-[11px] font-mono text-neutral-400 tracking-[0.4em] uppercase mb-4">
          Chapter {String(index + 1).padStart(2, "0")}
        </div>
        <h1 className="text-3xl md:text-5xl font-light text-white tracking-wide leading-tight">
          {chapter.title}
        </h1>
        <div className="mt-6 flex items-center justify-center gap-4 text-[11px] text-neutral-400">
          <span>{chapter.wordCount.toLocaleString()} words</span>
          <span className="opacity-40">|</span>
          <span>{chapter.readTime} min read</span>
        </div>
        <div className="mt-8 text-neutral-500 animate-bounce">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mx-auto">
            <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
          </svg>
        </div>
        {onCoverUpload && !chapter.hasCover && (
          <label className="mt-4 inline-flex items-center gap-1.5 text-[10px] text-neutral-500 hover:text-neutral-300 cursor-pointer transition-colors">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>
            Add cover
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onCoverUpload(e.target.files[0])} />
          </label>
        )}
      </div>
    </div>
  );
}

function MangaView({ panels, pageImages, loading }: { panels: MangaPanel[]; pageImages: Record<number, string>; loading: boolean }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="text-[var(--text-muted)] text-sm">Loading panels...</span>
      </div>
    );
  }

  if (panels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[var(--text-muted)]">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-40 mb-3">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
        <p className="text-sm">No manga panels for this chapter yet</p>
        <p className="text-xs mt-1 opacity-60">Upload images in the Image Gallery first</p>
      </div>
    );
  }

  // Group by page
  const pages = new Map<number, MangaPanel[]>();
  for (const p of panels) {
    if (!pages.has(p.page)) pages.set(p.page, []);
    pages.get(p.page)!.push(p);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12">
      {Array.from(pages.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([pageNum, pagePanels]) => {
          const hasAnyPanelImage = pagePanels.some((p) => p.imageUrl);
          const pageImage = pageImages[pageNum];

          return (
            <div key={pageNum} className="space-y-1">
              <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider text-center mb-3">
                Page {pageNum}
              </div>
              <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg overflow-hidden">
                {!hasAnyPanelImage && pageImage ? (
                  <img
                    src={pageImage}
                    alt={`Page ${pageNum}`}
                    className="w-full object-contain"
                    loading="lazy"
                  />
                ) : (
                  pagePanels.map((panel) => (
                    <div key={panel.id} className="border-b border-[var(--border-subtle)] last:border-b-0">
                      {panel.imageUrl ? (
                        <div className="relative">
                          <img
                            src={panel.imageUrl}
                            alt={panel.beatName}
                            className="w-full object-contain"
                            loading="lazy"
                          />
                          {(panel.narration || panel.dialogue) && (
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-8">
                              {panel.narration && (
                                <div className="bg-white/90 text-black text-xs px-3 py-1.5 rounded mb-1.5 max-w-[80%] italic">
                                  {panel.narration}
                                </div>
                              )}
                              {panel.dialogue && (
                                <div className="bg-white text-black text-xs px-3 py-1.5 rounded-full max-w-[70%] relative">
                                  {panel.dialogue}
                                  <div className="absolute -bottom-1 left-4 w-3 h-3 bg-white rotate-45" />
                                </div>
                              )}
                            </div>
                          )}
                          {panel.sfx && (
                            <div className="absolute top-3 right-3 text-white font-bold text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] italic">
                              {panel.sfx.replace(/[()]/g, "")}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-6 flex flex-col items-center justify-center min-h-[200px] text-[var(--text-muted)]">
                          <div className="text-[10px] font-mono mb-2">Panel {panel.id}</div>
                          <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">{panel.beatName}</div>
                          {panel.shot && <div className="text-[11px] opacity-60">{panel.shot}</div>}
                          {panel.narration && (
                            <div className="mt-3 text-xs italic border-l-2 border-[var(--border)] pl-3 max-w-md text-center">
                              {panel.narration}
                            </div>
                          )}
                          {panel.dialogue && (
                            <div className="mt-2 text-xs text-[var(--text-secondary)]">{panel.dialogue}</div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}

function applyHighlightsToDOM(
  container: HTMLElement,
  annotations: Annotation[]
) {
  const marks = annotations.filter(
    (a) => a.type === "highlight" || a.type === "copyedit"
  );
  if (marks.length === 0) return;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode as Text);
  }

  const fullText = textNodes.map((n) => n.textContent || "").join("");

  const sorted = [...marks].sort((a, b) => {
    const ai = fullText.indexOf(a.selectedText);
    const bi = fullText.indexOf(b.selectedText);
    return bi - ai;
  });

  for (const ann of sorted) {
    const searchText = ann.selectedText;
    let charOffset = 0;
    let matchStart = fullText.indexOf(searchText);
    if (matchStart === -1) continue;
    const matchEnd = matchStart + searchText.length;

    for (const textNode of textNodes) {
      const nodeText = textNode.textContent || "";
      const nodeStart = charOffset;
      const nodeEnd = charOffset + nodeText.length;
      charOffset = nodeEnd;

      if (nodeEnd <= matchStart || nodeStart >= matchEnd) continue;

      const overlapStart = Math.max(0, matchStart - nodeStart);
      const overlapEnd = Math.min(nodeText.length, matchEnd - nodeStart);

      if (textNode.parentElement?.tagName === "MARK") continue;

      const before = nodeText.slice(0, overlapStart);
      const matched = nodeText.slice(overlapStart, overlapEnd);
      const after = nodeText.slice(overlapEnd);

      const mark = document.createElement("mark");
      mark.setAttribute("data-annotation-id", ann.id);
      mark.textContent = matched;

      if (ann.type === "copyedit") {
        mark.style.backgroundColor = "rgba(239, 68, 68, 0.25)";
        mark.style.borderBottom = "2px wavy #ef4444";
        mark.style.color = "inherit";
      } else {
        mark.style.backgroundColor = (ann.color || "#fbbf24") + "44";
        mark.style.color = "inherit";
        mark.style.borderRadius = "2px";
        mark.style.padding = "1px 0";
      }

      mark.style.cursor = "pointer";
      mark.title =
        ann.type === "copyedit" && ann.suggestion
          ? `Edit: "${ann.suggestion}"`
          : ann.type === "highlight"
          ? "Highlight"
          : "";

      const parent = textNode.parentNode!;
      if (after) {
        parent.insertBefore(document.createTextNode(after), textNode.nextSibling);
      }
      parent.insertBefore(mark, textNode.nextSibling);
      if (before) {
        textNode.textContent = before;
      } else {
        parent.removeChild(textNode);
      }

      break;
    }
  }
}

function AnnotatedContent({
  content,
  annotations,
  onRemoveAnnotation,
}: {
  content: string;
  annotations: Annotation[];
  onRemoveAnnotation: (id: string) => void;
}) {
  const proseRef = useRef<HTMLDivElement>(null);
  const highlights = annotations.filter((a) => a.type === "highlight");
  const copyEdits = annotations.filter((a) => a.type === "copyedit");

  useEffect(() => {
    if (!proseRef.current) return;

    const existing = proseRef.current.querySelectorAll("mark[data-annotation-id]");
    existing.forEach((mark) => {
      const parent = mark.parentNode!;
      parent.replaceChild(document.createTextNode(mark.textContent || ""), mark);
      parent.normalize();
    });

    applyHighlightsToDOM(proseRef.current, annotations);
  }, [annotations, content]);

  return (
    <>
      <div ref={proseRef}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
      {(highlights.length > 0 || copyEdits.length > 0) && (
        <div className="mt-12 pt-8 border-t border-[var(--border-subtle)]">
          <h4 className="text-xs tracking-widest uppercase text-[var(--text-muted)] mb-4">
            Annotations ({highlights.length + copyEdits.length})
          </h4>
          {highlights.map((h) => (
            <div key={h.id} className="flex items-start gap-3 mb-3 group">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                style={{ background: h.color || "#fbbf24" }}
              />
              <div className="flex-1 text-sm text-[var(--text-muted)]">
                &quot;{h.selectedText.slice(0, 80)}{h.selectedText.length > 80 ? "..." : ""}&quot;
              </div>
              <button
                onClick={() => onRemoveAnnotation(h.id)}
                className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs transition-opacity"
              >
                &times;
              </button>
            </div>
          ))}
          {copyEdits.map((ce) => (
            <div key={ce.id} className="flex items-start gap-3 mb-3 group">
              <div className="w-3 h-3 rounded-full flex-shrink-0 mt-1 bg-red-500/60" />
              <div className="flex-1">
                <div className="text-sm text-[var(--text-muted)] line-through">
                  &quot;{ce.selectedText.slice(0, 60)}&quot;
                </div>
                {ce.suggestion && (
                  <div className="text-sm text-emerald-400 mt-0.5">
                    &rarr; &quot;{ce.suggestion}&quot;
                  </div>
                )}
              </div>
              <button
                onClick={() => onRemoveAnnotation(ce.id)}
                className="opacity-0 group-hover:opacity-100 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs transition-opacity"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function AnnotationPopover({
  popover,
  onHighlight,
  onBookmark,
  onCopyEdit,
  onClose,
}: {
  popover: PopoverState;
  onHighlight: (color: string) => void;
  onBookmark: () => void;
  onCopyEdit: (suggestion: string) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"menu" | "copyedit">("menu");
  const [suggestion, setSuggestion] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    setTimeout(() => document.addEventListener("mousedown", handler), 0);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="fixed z-[100] bg-[var(--bg-elevated)] shadow-lg border border-[var(--border)] rounded-lg p-3"
      style={{
        left: Math.max(16, popover.x - 120),
        top: Math.max(16, popover.y - 80),
      }}
    >
      {mode === "menu" ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-1.5">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onHighlight(color)}
                className="w-6 h-6 rounded-full hover:scale-110 transition-transform"
                style={{ background: color }}
                title="Highlight"
              />
            ))}
          </div>
          <div className="flex gap-2 mt-1">
            <button
              onClick={onBookmark}
              className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded hover:bg-[var(--bg-hover)]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
              </svg>
              Bookmark
            </button>
            <button
              onClick={() => setMode("copyedit")}
              className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded hover:bg-[var(--bg-hover)]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit
            </button>
          </div>
        </div>
      ) : (
        <div className="w-64">
          <div className="text-[11px] text-[var(--text-muted)] mb-2 truncate">
            &quot;{popover.selectedText.slice(0, 40)}...&quot;
          </div>
          <input
            type="text"
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            placeholder="Suggest replacement..."
            className="w-full text-sm bg-transparent border border-[var(--input-border)] rounded px-2 py-1.5 text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none focus:border-[var(--input-focus)]"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && suggestion.trim()) {
                onCopyEdit(suggestion.trim());
              }
            }}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => setMode("menu")}
              className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={() => suggestion.trim() && onCopyEdit(suggestion.trim())}
              className="text-[11px] text-emerald-400 hover:text-emerald-300"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
