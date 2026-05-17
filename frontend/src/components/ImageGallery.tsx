import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchStoryboardScenes,
  fetchStoryboardPanels,
  fetchSceneImages,
  uploadSceneImage,
  deleteSceneImage,
  unlinkSceneImage,
  updateSceneImageMeta,
  getSceneImageUrl,
  fetchReferenceImages,
  uploadReferenceImage,
  deleteReferenceImage,
  getReferenceImageUrl,
  fetchGalleryCharacters,
  fetchCharacterImages,
  uploadCharacterImage,
  deleteCharacterImage,
  getCharacterImageUrl,
  fetchGalleryWorld,
  fetchWorldImages,
  uploadWorldImage,
  deleteWorldImage,
  getWorldImageUrl,
} from "../lib/api";
import type { PanelInfo, SceneSummary, ImageMeta, GalleryCategory } from "../lib/api";

type View = "storyboard" | "characters" | "world" | "references";

interface ImageGalleryProps {
  story: string;
  scene?: string;
  onClose: () => void;
}

export default function ImageGallery({ story, scene: initialScene, onClose }: ImageGalleryProps) {
  const [view, setView] = useState<View>("storyboard");
  const [lightbox, setLightbox] = useState<{ src: string; label: string } | null>(null);

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-primary)] flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] flex-shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-sm font-medium text-[var(--text-primary)]">Gallery</h2>
          <nav className="flex gap-1">
            {(["storyboard", "characters", "world", "references"] as View[]).map((v) => (
              <NavTab key={v} active={view === v} onClick={() => setView(v)}>
                {v === "storyboard" ? "Storyboard" : v === "characters" ? "Characters" : v === "world" ? "World" : "References"}
              </NavTab>
            ))}
          </nav>
        </div>
        <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {view === "storyboard" && <StoryboardView story={story} initialScene={initialScene} onLightbox={setLightbox} />}
        {view === "characters" && <CharactersView story={story} onLightbox={setLightbox} />}
        {view === "world" && <WorldView story={story} onLightbox={setLightbox} />}
        {view === "references" && <ReferencesView story={story} onLightbox={setLightbox} />}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center cursor-pointer" onClick={() => setLightbox(null)}>
          <img src={lightbox.src} alt={lightbox.label} className="max-w-[90vw] max-h-[90vh] object-contain" />
          <div className="absolute bottom-6 text-white/60 text-xs">{lightbox.label}</div>
        </div>
      )}
    </div>
  );
}

// ===================== STORYBOARD VIEW =====================

function StoryboardView({ story, initialScene, onLightbox }: { story: string; initialScene?: string; onLightbox: (lb: { src: string; label: string }) => void }) {
  const [scenes, setScenes] = useState<SceneSummary[]>([]);
  const [selectedScene, setSelectedScene] = useState<string>(initialScene || "");
  const [panels, setPanels] = useState<PanelInfo[]>([]);
  const [images, setImages] = useState<ImageMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);

  const loadScenes = useCallback(async () => {
    setLoading(true);
    const data = await fetchStoryboardScenes(story);
    setScenes(data);
    setLoading(false);
  }, [story]);

  const loadPanels = useCallback(async (sceneId: string, initial = false) => {
    if (initial) setLoading(true);
    const [p, i] = await Promise.all([fetchStoryboardPanels(story, sceneId), fetchSceneImages(story, sceneId)]);
    setPanels(p);
    setImages(i);
    if (initial) setLoading(false);
  }, [story]);

  const refreshImages = useCallback(async () => {
    if (!selectedScene) return;
    const i = await fetchSceneImages(story, selectedScene);
    setImages(i);
  }, [story, selectedScene]);

  useEffect(() => {
    if (selectedScene) loadPanels(selectedScene, true);
    else loadScenes();
  }, [selectedScene, loadScenes, loadPanels]);

  const handleUploadToPanel = useCallback(async (file: File, panelId: string, page: number) => {
    setUploading(panelId);
    const ext = file.name.split(".").pop() || "png";
    const filename = `page-${String(page).padStart(2, "0")}-panel-${panelId.replace(".", "-")}.${ext}`;
    await uploadSceneImage(story, selectedScene, file, { panel: panelId, page, filename });
    await refreshImages();
    setUploading(null);
  }, [story, selectedScene, refreshImages]);

  const handleUploadPage = useCallback(async (file: File, page: number) => {
    setUploading(`page-${page}`);
    const ext = file.name.split(".").pop() || "png";
    const filename = `page-${String(page).padStart(2, "0")}.${ext}`;
    await uploadSceneImage(story, selectedScene, file, { panel: `page-${page}`, page, filename, label: `Page ${page}` });
    await refreshImages();
    setUploading(null);
  }, [story, selectedScene, refreshImages]);

  const handleUnlink = useCallback(async (filename: string) => {
    await unlinkSceneImage(story, selectedScene, filename);
    await refreshImages();
  }, [story, selectedScene, refreshImages]);

  const handleDelete = useCallback(async (filename: string) => {
    await deleteSceneImage(story, selectedScene, filename);
    await refreshImages();
  }, [story, selectedScene, refreshImages]);

  if (loading) return <Loading />;

  if (!selectedScene) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-2">
        {scenes.map((s) => (
          <button key={s.scene} onClick={() => setSelectedScene(s.scene)} className="w-full text-left p-4 rounded-lg border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-hover)] transition-all flex items-center justify-between group">
            <div>
              <div className="text-sm text-[var(--text-primary)] font-medium">{formatScene(s.scene)}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-1">{s.hasVisuals ? `${s.panelCount} panels` : "No storyboard"}</div>
            </div>
            <span className="text-[10px] bg-[var(--bg-active)] text-[var(--text-secondary)] px-2 py-0.5 rounded">{s.panelCount}</span>
          </button>
        ))}
      </div>
    );
  }

  const pages = groupByPage(panels);

  return (
    <div className="max-w-7xl mx-auto p-6">
      <button onClick={() => setSelectedScene("")} className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] mb-4 flex items-center gap-1">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
        All Scenes
      </button>
      <h3 className="text-lg text-[var(--text-primary)] font-medium mb-6">{formatScene(selectedScene)}</h3>

      {pages.map(({ page, panels: pagePanels }) => {
        const pageImg = images.find((i) => i.panel === `page-${page}`);
        const pagePrompt = buildPagePrompt(pagePanels);
        return (
          <div key={page} className="mb-10">
            <PageHeader
              page={page}
              panelCount={pagePanels.length}
              pagePrompt={pagePrompt}
              imageSrc={pageImg ? getSceneImageUrl(story, selectedScene, pageImg.filename) : undefined}
              isUploading={uploading === `page-${page}`}
              onUploadPage={(file) => handleUploadPage(file, page)}
              onUnlinkPage={pageImg ? () => handleUnlink(pageImg.filename) : undefined}
              onDeletePage={pageImg ? () => handleDelete(pageImg.filename) : undefined}
              onLightbox={onLightbox}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
              {pagePanels.map((panel) => {
                const img = images.find((i) => i.panel === panel.id);
                return (
                  <PanelSlot
                    key={panel.id}
                    panel={panel}
                    imageSrc={img ? getSceneImageUrl(story, selectedScene, img.filename) : undefined}
                    imageFilename={img?.filename}
                    isUploading={uploading === panel.id}
                    onUpload={(file) => handleUploadToPanel(file, panel.id, panel.page)}
                    onUnlink={img ? () => handleUnlink(img.filename) : undefined}
                    onDelete={img ? () => handleDelete(img.filename) : undefined}
                    onLightbox={onLightbox}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ===================== CHARACTERS VIEW =====================

function CharactersView({ story, onLightbox }: { story: string; onLightbox: (lb: { src: string; label: string }) => void }) {
  const [characters, setCharacters] = useState<GalleryCategory[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [images, setImages] = useState<ImageMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchGalleryCharacters(story);
    setCharacters(data);
    setLoading(false);
  }, [story]);

  const loadImages = useCallback(async (char: string) => {
    setLoading(true);
    const data = await fetchCharacterImages(story, char);
    setImages(data);
    setLoading(false);
  }, [story]);

  useEffect(() => {
    if (selected) loadImages(selected);
    else load();
  }, [selected, load, loadImages]);

  const handleUpload = useCallback(async (file: File) => {
    await uploadCharacterImage(story, selected, file);
    await loadImages(selected);
  }, [story, selected, loadImages]);

  const handleDelete = useCallback(async (filename: string) => {
    await deleteCharacterImage(story, selected, filename);
    await loadImages(selected);
  }, [story, selected, loadImages]);

  if (loading) return <Loading />;

  if (!selected) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-2">
        {characters.map((ch) => (
          <button key={ch.name} onClick={() => setSelected(ch.name)} className="w-full text-left p-4 rounded-lg border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-hover)] transition-all flex items-center justify-between">
            <div className="text-sm text-[var(--text-primary)] font-medium capitalize">{ch.name}</div>
            <span className="text-[10px] bg-[var(--bg-active)] text-[var(--text-secondary)] px-2 py-0.5 rounded">{ch.imageCount} images</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <CategoryImageGrid
      title={selected}
      images={images}
      getUrl={(filename) => getCharacterImageUrl(story, selected, filename)}
      onBack={() => setSelected("")}
      onUpload={handleUpload}
      onDelete={handleDelete}
      onLightbox={onLightbox}
    />
  );
}

// ===================== WORLD VIEW =====================

function WorldView({ story, onLightbox }: { story: string; onLightbox: (lb: { src: string; label: string }) => void }) {
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [images, setImages] = useState<ImageMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchGalleryWorld(story);
    setCategories(data);
    setLoading(false);
  }, [story]);

  const loadImages = useCallback(async (cat: string) => {
    setLoading(true);
    const data = await fetchWorldImages(story, cat);
    setImages(data);
    setLoading(false);
  }, [story]);

  useEffect(() => {
    if (selected) loadImages(selected);
    else load();
  }, [selected, load, loadImages]);

  const handleUpload = useCallback(async (file: File) => {
    await uploadWorldImage(story, selected, file);
    await loadImages(selected);
  }, [story, selected, loadImages]);

  const handleDelete = useCallback(async (filename: string) => {
    await deleteWorldImage(story, selected, filename);
    await loadImages(selected);
  }, [story, selected, loadImages]);

  if (loading) return <Loading />;

  if (!selected) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-2">
        {categories.map((cat) => (
          <button key={cat.name} onClick={() => setSelected(cat.name)} className="w-full text-left p-4 rounded-lg border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-hover)] transition-all flex items-center justify-between">
            <div className="text-sm text-[var(--text-primary)] font-medium capitalize">{cat.name.replace("/", " / ")}</div>
            <span className="text-[10px] bg-[var(--bg-active)] text-[var(--text-secondary)] px-2 py-0.5 rounded">{cat.imageCount} images</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <CategoryImageGrid
      title={selected.replace("/", " / ")}
      images={images}
      getUrl={(filename) => getWorldImageUrl(story, selected, filename)}
      onBack={() => setSelected("")}
      onUpload={handleUpload}
      onDelete={handleDelete}
      onLightbox={onLightbox}
    />
  );
}

// ===================== REFERENCES VIEW =====================

function ReferencesView({ story, onLightbox }: { story: string; onLightbox: (lb: { src: string; label: string }) => void }) {
  const [images, setImages] = useState<ImageMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchReferenceImages(story);
    setImages(data);
    setLoading(false);
  }, [story]);

  useEffect(() => { load(); }, [load]);

  const handleUpload = useCallback(async (file: File) => {
    await uploadReferenceImage(story, file);
    await load();
  }, [story, load]);

  const handleDelete = useCallback(async (filename: string) => {
    await deleteReferenceImage(story, filename);
    await load();
  }, [story, load]);

  if (loading) return <Loading />;

  return (
    <CategoryImageGrid
      title="References"
      images={images}
      getUrl={(filename) => getReferenceImageUrl(story, filename)}
      onUpload={handleUpload}
      onDelete={handleDelete}
      onLightbox={onLightbox}
    />
  );
}

// ===================== SHARED COMPONENTS =====================

function CategoryImageGrid({
  title,
  images,
  getUrl,
  onBack,
  onUpload,
  onDelete,
  onLightbox,
}: {
  title: string;
  images: ImageMeta[];
  getUrl: (filename: string) => string;
  onBack?: () => void;
  onUpload: (file: File) => void;
  onDelete: (filename: string) => void;
  onLightbox: (lb: { src: string; label: string }) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    for (const file of Array.from(e.dataTransfer.files)) onUpload(file);
  };

  return (
    <div
      className={`max-w-6xl mx-auto p-6 ${dragOver ? "ring-2 ring-inset ring-[var(--accent)] rounded-lg" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
          )}
          <h3 className="text-lg text-[var(--text-primary)] font-medium capitalize">{title}</h3>
          <span className="text-[10px] bg-[var(--bg-active)] text-[var(--text-muted)] px-2 py-0.5 rounded">{images.length}</span>
        </div>
        <button onClick={() => fileRef.current?.click()} className="text-xs px-3 py-1.5 bg-[var(--accent)] text-[var(--bg-primary)] rounded hover:opacity-80 transition-opacity">
          + Add Images
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { if (e.target.files) for (const f of Array.from(e.target.files)) onUpload(f); }} />
      </div>

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--text-muted)] border-2 border-dashed border-[var(--border)] rounded-lg">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="opacity-40 mb-3">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <p className="text-sm">Drop images here or click "+ Add Images"</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {images.map((img) => (
            <ImageCard
              key={img.filename}
              image={img}
              src={getUrl(img.filename)}
              onDelete={() => onDelete(img.filename)}
              onLightbox={onLightbox}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ImageCard({ image, src, onDelete, onLightbox }: {
  image: ImageMeta;
  src: string;
  onDelete: () => void;
  onLightbox: (lb: { src: string; label: string }) => void;
}) {
  const [confirmDel, setConfirmDel] = useState(false);

  return (
    <div className="rounded-lg border border-[var(--border)] overflow-hidden group hover:border-[var(--text-muted)] transition-colors">
      <div className="aspect-square bg-[var(--bg-tertiary)] relative">
        <img src={src} alt={image.label || image.filename} className="w-full h-full object-cover cursor-pointer" loading="lazy" onClick={() => onLightbox({ src, label: image.label || image.filename })} />
        <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          {confirmDel ? (
            <button onClick={(e) => { e.stopPropagation(); onDelete(); setConfirmDel(false); }} className="p-1.5 bg-red-500/80 rounded text-white text-[10px]">Delete</button>
          ) : (
            <button onClick={(e) => { e.stopPropagation(); setConfirmDel(true); }} className="p-1 bg-black/60 rounded text-white/80 hover:bg-red-500/80">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>
          )}
        </div>
      </div>
      <div className="p-2">
        <p className="text-[10px] text-[var(--text-secondary)] truncate">{image.label || image.filename}</p>
      </div>
    </div>
  );
}

function PanelSlot({ panel, imageSrc, imageFilename, isUploading, onUpload, onUnlink, onDelete, onLightbox }: {
  panel: PanelInfo;
  imageSrc?: string;
  imageFilename?: string;
  isUploading: boolean;
  onUpload: (file: File) => void;
  onUnlink?: () => void;
  onDelete?: () => void;
  onLightbox: (lb: { src: string; label: string }) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) onUpload(e.dataTransfer.files[0]);
  };

  const copyPrompt = () => {
    if (panel.prompt) {
      navigator.clipboard.writeText(panel.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const sizeLabel = panel.size.toLowerCase().includes("full") ? "splash"
    : panel.size.toLowerCase().includes("half") ? "half"
    : panel.size.toLowerCase().includes("small") ? "sm" : "std";

  return (
    <div
      className={`rounded-lg border overflow-hidden transition-all ${dragOver ? "border-[var(--accent)] ring-1 ring-[var(--accent)]" : "border-[var(--border)] hover:border-[var(--text-muted)]"}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Image area */}
      <div className="aspect-[3/4] bg-[var(--bg-tertiary)] relative group">
        {imageSrc ? (
          <>
            <img src={imageSrc} alt={panel.beatName} className="w-full h-full object-cover cursor-pointer" onClick={() => !showActions && onLightbox({ src: imageSrc, label: `P${panel.page}.${panel.id} — ${panel.beatName}` })} />
            {showActions ? (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 p-3" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => fileRef.current?.click()} className="w-full px-3 py-2 bg-white/20 rounded text-white text-xs hover:bg-white/30 flex items-center gap-2 justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>
                  Replace
                </button>
                {onUnlink && (
                  <button onClick={() => { onUnlink(); setShowActions(false); }} className="w-full px-3 py-2 bg-yellow-500/30 rounded text-yellow-200 text-xs hover:bg-yellow-500/50 flex items-center gap-2 justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" /></svg>
                    Unlink
                  </button>
                )}
                {onDelete && (
                  <button onClick={() => { onDelete(); setShowActions(false); }} className="w-full px-3 py-2 bg-red-500/30 rounded text-red-200 text-xs hover:bg-red-500/50 flex items-center gap-2 justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                    Delete File
                  </button>
                )}
                <button onClick={() => setShowActions(false)} className="w-full px-3 py-1.5 text-white/60 text-[10px] hover:text-white">
                  Cancel
                </button>
              </div>
            ) : (
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setShowActions(true)} className="p-1.5 bg-black/60 rounded text-white/80 hover:bg-black/80">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                </button>
              </div>
            )}
          </>
        ) : (
          <button onClick={() => fileRef.current?.click()} className="w-full h-full flex flex-col items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
            {isUploading ? <span className="text-xs">Uploading...</span> : (
              <><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 5v14M5 12h14" /></svg><span className="text-[10px] mt-1">Drop or click</span></>
            )}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          <span className="text-[9px] bg-black/70 text-white px-1.5 py-0.5 rounded font-mono">{panel.id}</span>
          <span className="text-[9px] bg-black/50 text-white/70 px-1.5 py-0.5 rounded">{sizeLabel}</span>
        </div>
      </div>

      {/* Panel info */}
      <div className="p-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[12px] text-[var(--text-primary)] font-medium leading-tight">{panel.beatName}</p>
        </div>

        {panel.shot && <p className="text-[10px] text-[var(--text-muted)]">{panel.shot}</p>}
        {panel.keyDetail && <p className="text-[10px] text-[var(--text-secondary)] italic">{panel.keyDetail}</p>}
        {panel.narration && <p className="text-[10px] text-[var(--text-muted)] border-l-2 border-[var(--border)] pl-2">{panel.narration}</p>}
        {panel.dialogue && <p className="text-[10px] text-[var(--text-secondary)]">{panel.dialogue}</p>}
        {panel.sfx && <p className="text-[10px] text-[var(--text-muted)] font-mono">SFX: {panel.sfx}</p>}

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 pt-1.5 border-t border-[var(--border-subtle)]">
          {panel.prompt && (
            <button
              onClick={copyPrompt}
              className={`text-[9px] px-2 py-1 rounded border transition-colors ${copied ? "bg-green-500/20 border-green-500/40 text-green-400" : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--text-muted)]"}`}
            >
              {copied ? "Copied!" : "Copy Prompt"}
            </button>
          )}
          {panel.prompt && (
            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="text-[9px] px-2 py-1 rounded border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
            >
              {showPrompt ? "Hide" : "View"}
            </button>
          )}
        </div>

        {showPrompt && panel.prompt && (
          <div className="mt-2 p-2 bg-[var(--bg-tertiary)] rounded text-[10px] text-[var(--text-muted)] leading-relaxed break-all select-all">
            {panel.prompt}
          </div>
        )}
      </div>
    </div>
  );
}

function NavTab({ active, disabled, onClick, children }: { active: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`text-xs px-3 py-1.5 rounded transition-colors ${active ? "bg-[var(--bg-active)] text-[var(--text-primary)]" : disabled ? "text-[var(--text-muted)] opacity-40 cursor-not-allowed" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"}`}>
      {children}
    </button>
  );
}

function Loading() {
  return <div className="flex items-center justify-center h-64"><span className="text-[var(--text-muted)] text-sm">Loading...</span></div>;
}

function PageHeader({ page, panelCount, pagePrompt, imageSrc, isUploading, onUploadPage, onUnlinkPage, onDeletePage, onLightbox }: {
  page: number;
  panelCount: number;
  pagePrompt: string;
  imageSrc?: string;
  isUploading: boolean;
  onUploadPage: (file: File) => void;
  onUnlinkPage?: () => void;
  onDeletePage?: () => void;
  onLightbox: (lb: { src: string; label: string }) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const copyPrompt = () => {
    navigator.clipboard.writeText(pagePrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="border border-[var(--border)] rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg-secondary)]">
        <div className="flex items-center gap-3">
          <h4 className="text-sm font-medium text-[var(--text-primary)]">Page {page}</h4>
          <span className="text-[10px] text-[var(--text-muted)]">{panelCount} panels</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copyPrompt}
            className={`text-[10px] px-2.5 py-1 rounded border transition-colors ${copied ? "bg-green-500/20 border-green-500/40 text-green-400" : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)]"}`}
          >
            {copied ? "Copied!" : "Copy Page Prompt"}
          </button>
          <button
            onClick={() => setShowPrompt(!showPrompt)}
            className="text-[10px] px-2.5 py-1 rounded border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
          >
            {showPrompt ? "Hide" : "View Prompt"}
          </button>
        </div>
      </div>

      {showPrompt && (
        <div className="px-4 py-3 bg-[var(--bg-tertiary)] border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] leading-relaxed whitespace-pre-wrap select-all max-h-48 overflow-y-auto">
          {pagePrompt}
        </div>
      )}

      {/* Page image slot */}
      <div
        className={`border-t border-[var(--border-subtle)] ${dragOver ? "ring-2 ring-inset ring-[var(--accent)]" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) onUploadPage(e.dataTransfer.files[0]); }}
      >
        {imageSrc ? (
          <div className="relative group">
            <img
              src={imageSrc}
              alt={`Page ${page}`}
              className="w-full max-h-[500px] object-contain bg-black cursor-pointer"
              onClick={() => !showActions && onLightbox({ src: imageSrc, label: `Page ${page}` })}
            />
            {showActions ? (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                <div className="flex gap-2">
                  <button onClick={() => { fileRef.current?.click(); setShowActions(false); }} className="px-3 py-2 bg-white/20 rounded text-white text-xs hover:bg-white/30">Replace</button>
                  {onUnlinkPage && <button onClick={() => { onUnlinkPage(); setShowActions(false); }} className="px-3 py-2 bg-yellow-500/30 rounded text-yellow-200 text-xs hover:bg-yellow-500/50">Unlink</button>}
                  {onDeletePage && <button onClick={() => { onDeletePage(); setShowActions(false); }} className="px-3 py-2 bg-red-500/30 rounded text-red-200 text-xs hover:bg-red-500/50">Delete</button>}
                  <button onClick={() => setShowActions(false)} className="px-3 py-2 bg-white/10 rounded text-white/60 text-xs hover:text-white">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setShowActions(true)} className="p-2 bg-black/60 rounded text-white/80 hover:bg-black/80">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full py-8 flex flex-col items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            {isUploading ? (
              <span className="text-xs">Uploading...</span>
            ) : (
              <>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 5v14M5 12h14" /></svg>
                <span className="text-[11px] mt-1">Drop page image here or click to upload</span>
              </>
            )}
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onUploadPage(e.target.files[0])} />
      </div>
    </div>
  );
}

// --- Helpers ---

function buildPagePrompt(panels: PanelInfo[]): string {
  const lines: string[] = [];
  lines.push(`Manga page with ${panels.length} panels:\n`);
  for (const p of panels) {
    lines.push(`[Panel ${p.id} — ${p.beatName} (${p.size})]`);
    if (p.prompt) lines.push(p.prompt);
    if (p.narration) lines.push(`Narration: "${p.narration}"`);
    if (p.dialogue) lines.push(`Dialogue: ${p.dialogue}`);
    if (p.sfx) lines.push(`SFX: ${p.sfx}`);
    lines.push("");
  }
  return lines.join("\n");
}

function formatScene(scene: string): string {
  return scene.replace(/^s\d+-/, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function groupByPage(panels: PanelInfo[]): { page: number; panels: PanelInfo[] }[] {
  const map = new Map<number, PanelInfo[]>();
  for (const p of panels) {
    if (!map.has(p.page)) map.set(p.page, []);
    map.get(p.page)!.push(p);
  }
  return Array.from(map.entries()).sort((a, b) => a[0] - b[0]).map(([page, panels]) => ({ page, panels }));
}
