---
about: "Index and usage guide for the visual bible system — AI image generation + manga assembly pipeline."
last_updated: "2026-05-05"
updated_at: "s02"
change: "Major update — added full pipeline workflow, dialogue/narration integration, manga assembly tools, typesetting guidance"
---

# Visual Bible — The Rift Cities

## Purpose

This system converts each written chapter into a fully illustrated colored manga chapter. It provides:
1. **Consistent character/location visuals** across all panels and chapters
2. **Panel-by-panel storyboards** with image prompts + dialogue + narration
3. **A repeatable pipeline** — write once, generate consistently

---

## The Full Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│  WRITING PHASE (AI-assisted)                                     │
│                                                                   │
│  /write-scene  →  /update-state  →  /storyboard                 │
│  (prose)          (tracking)        (panels + dialogue + prompts)│
└──────────────────────────────┬────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│  GENERATION PHASE (you + AI image tool)                          │
│                                                                   │
│  Step 1: Generate character reference sheets (ONCE per character)│
│  Step 2: Generate panels from storyboard prompts + ref images   │
│  Step 3: Review for consistency, re-gen any drifted panels      │
└──────────────────────────────┬────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│  ASSEMBLY PHASE (manga typesetting tool)                         │
│                                                                   │
│  Step 1: Layout panels on pages (panel grid from storyboard)    │
│  Step 2: Add speech bubbles + narration boxes (text from visuals)│
│  Step 3: Add SFX text if needed                                  │
│  Step 4: Export final manga pages                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Step-by-Step: What YOU Do

### Phase 1 — Setup (once per story)

1. **Generate character reference sheets.** Use each character's `AI Generation Prompt Block` from their `appearance.md` file. Generate 4 images per character:
   - Front face (neutral expression)
   - 3/4 angle (slight expression)
   - Left profile
   - Full body (default outfit)
   
   Save these to `visual-bible/reference-images/{character}-sheet.png`

2. **Generate location references.** Use the location identity blocks from `visual-bible/locations/`. Generate 1-2 establishing shots per key location. Save to `visual-bible/reference-images/`.

3. **Pick your tool and set up consistency anchors:**
   - Midjourney: Upload character sheets, use `--cref [url]` + `--cw 100`
   - ComfyUI: Load character sheets into IP-Adapter
   - ChatGPT: Generate in one session, reference Gen IDs
   - Stable Diffusion: Train a LoRA per character (15-30 images)

### Phase 2 — Per Chapter (after writing)

1. **The storyboard is auto-generated** by the `/storyboard` skill (or included in `/write-scene`). It lives in `scenes/s{NN}/visuals.md`.

2. **Open the storyboard.** Each panel has:
   - Image generation prompt (copy-paste into your AI tool)
   - Dialogue lines (what speech bubbles contain)
   - Narration text (what caption boxes contain)
   - Panel size + position on page

3. **Generate images panel by panel:**
   - Copy the `Full prompt:` block
   - Attach your character reference image
   - Generate
   - If consistency drifts, re-gen with tighter language or ref image re-attached

4. **Assemble manga pages** using a typesetting tool (see below):
   - Import generated panel images
   - Arrange per the page layout in the storyboard
   - Add speech bubbles with the dialogue text
   - Add narration caption boxes
   - Export as pages

### Phase 3 — Per Chapter Quality Check

- Compare characters across panels — same face? same outfit? same hair?
- Check lighting progression — does it get darker/warmer/cooler as specified?
- Verify dialogue placement doesn't obscure key visual details
- Review reading order (right-to-left for manga, left-to-right for manhwa — we use LEFT-TO-RIGHT)

---

## Storyboard Format (what `/storyboard` generates)

Each panel in `visuals.md` includes:

```markdown
### Panel 3.2 — {Beat Name} (standard panel)

- **Shot**: Medium
- **Characters**: Wren, mid-stride
- **Expression**: Alert, slight smile
- **Background**: Market stalls, lanterns
- **Lighting**: Dual amber/blue
- **Key detail**: His coat streaming behind him

**Dialogue:**
> WREN: "Seven minutes isn't a pattern. It's a crowd."

**Narration:**
> The market parted around him like water. He'd learned to read the gaps.

**SFX:**
> (tap tap tap — footsteps on wet stone)

**Full prompt:**
> colored manga illustration, medium shot, Wren 15-year-old boy lean wiry...

**Panel position:** Page 3, upper-right, standard size
```

The **dialogue**, **narration**, and **SFX** fields are what you typeset onto the generated image.

---

## Manga Page Assembly Tools

| Tool | Type | Best For | Cost |
|------|------|----------|------|
| **Clip Studio Paint** | Desktop app | Professional manga layout, rulers, panel tools, speech bubbles | $50 one-time |
| **Photoshop + manga templates** | Desktop app | If you already have it — custom panel layouts | Subscription |
| **Canva (manga template)** | Web | Quick assembly, limited panel customization | Free/Pro |
| **MediBang Paint** | Desktop/mobile | Free manga-specific tools, cloud fonts, panel dividers | Free |
| **ComicLife** | Desktop | Drag-and-drop panel layout, good for non-artists | $30 |
| **Manga Page Creator (web)** | Browser tool | Quick panel grid generation, upload images | Free |

**Recommended: Clip Studio Paint** — has native manga panel tools, speech bubble tools, reading-direction support, and can handle the full assembly workflow.

---

## Typesetting Rules

### Speech Bubbles

- **Standard dialogue**: White bubble, black outline, rounded
- **Whisper/thought**: Cloud-shaped or no outline (just text floating)
- **Shouting**: Spiky bubble edges
- **Narration/internal**: Rectangular caption box, placed at top or bottom of panel

### Font

- Dialogue: A clean sans-serif manga font (e.g., Wild Words, Anime Ace, CC WildWords)
- Narration: Slightly different — italic or serif variant for inner monologue
- SFX: Stylized, integrated into the art (can be added in generation prompt or in post)

### Reading Order

We use **LEFT-TO-RIGHT** reading order (manhwa/webtoon style, not Japanese right-to-left). This affects:
- Panel flow on each page
- Speech bubble placement within panels (leftmost bubble is read first)
- Page turn reveals (the last panel on a right page is the cliffhanger)

### Dialogue Density

- **Max 3 speech bubbles per standard panel** (more = too crowded)
- **Max 2 lines per bubble** (if more, split into two bubbles)
- **Dialogue-heavy scenes**: Use more panels with less art complexity
- **Action/emotional scenes**: Reduce or eliminate dialogue, let art carry it
- **Rule**: If a panel's key detail would be obscured by text, move dialogue to the next panel

---

## Consistency Anchors

### Character Reference Images (generate FIRST)

| Character | Reference Sheet | Status |
|-----------|----------------|--------|
| Wren | `reference-images/wren-sheet.png` | Not yet generated |
| Maren | `reference-images/maren-sheet.png` | Not yet generated |
| Kael | `reference-images/kael-sheet.png` | Not yet generated |
| Nira | `reference-images/nira-sheet.png` | Not yet generated |
| Theron | `reference-images/theron-sheet.png` | Not yet generated |

### Location Reference Images

| Location | Reference | Status |
|----------|-----------|--------|
| Threshold Market (night) | `reference-images/threshold-market-night.png` | Not yet generated |
| Maren's Office | `reference-images/maren-office.png` | Not yet generated |
| Eastern Dock | `reference-images/eastern-dock-night.png` | Not yet generated |
| Rooftop | `reference-images/rooftop-night.png` | Not yet generated |

---

## How It Fits the Writing Workflow

```
/write-scene {slug}      ← writes prose (draft.md) + scene files
                            NOW ALSO generates visuals.md with panels + dialogue
                            
/update-state {scene}    ← updates tracking (unchanged)

You then:
1. Open visuals.md
2. Generate images panel by panel (paste prompts + attach ref images)
3. Assemble pages in Clip Studio / Photoshop
4. Add dialogue from the storyboard
5. Export manga chapter
```

The storyboard generation becomes part of the `/write-scene` output — after the prose draft is written, the visual breakdown is auto-created using the draft + character appearances + location files.

---

## Files

| File | Purpose |
|------|---------|
| `style-guide.md` | Master art style — coloring, linework, lighting rules, shot types |
| `locations/threshold.md` | Location prompt blocks for Threshold sub-locations |
| `prompt-templates/scene-storyboard-template.md` | Template for new storyboards |
| `reference-images/` | Generated reference sheets (populate as you generate) |
| `README.md` | This file — the full pipeline guide |

## Scene Storyboard Status

| Scene | File | Key Panels | Dialogue | Status |
|-------|------|------------|----------|--------|
| s01-threshold-night | `scenes/s01/visuals.md` | 35 | Needs addition | Prompts complete |
| s02-the-broker | `scenes/s02/visuals.md` | 30 | Needs addition | Prompts complete |
