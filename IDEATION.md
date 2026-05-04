# Lorekeeper — Ideation & Vision

## What Is This?

Lorekeeper is a local story creation workbench that treats narrative consistency as a first-class engineering problem. It manages stories as structured markdown files with versioned character state, causal event tracking, and knowledge matrices — enabling AI to be a constrained collaborator rather than an unconstrained generator.

## The Problem

AI-generated long-form fiction is inconsistent. Characters drift personality mid-story. People reference information they shouldn't know yet. Timeline events contradict each other. Physical descriptions change. Plot threads get dropped. Magic/world rules get violated.

This happens because current tools (Sudowrite, NovelAI, etc.) feed the AI prose context — "here's what I've written so far, continue." The AI has no structured understanding of character state, knowledge boundaries, or world constraints. It generates plausible-sounding text that subtly breaks the story.

## The Insight

The consistency problem is a state management problem, not a generation problem. If you give the AI the right structured context — who this character is, what they know right now, what they want, what world rules constrain them — the generation quality follows automatically. The tool's value is in constraining the AI, not unleashing it.

## Core Design Decisions

### 1. Markdown + Folders, Not a Database

- Stories are human-readable, git-trackable, portable
- No vendor lock-in, no proprietary format
- Users can edit files directly or through the tool
- Each story is self-contained in its own folder
- Templates are copied, not linked — each story is independent

### 2. Scene as the Atomic Unit

- Generation happens scene-by-scene, not chapter-by-chapter or book-by-book
- Each scene carries its own context: who's present, what they know, what the scene's purpose is
- After each scene, state is updated — characters, knowledge, timeline
- This prevents the "context drift" problem of generating long stretches

### 3. Character State Is Versioned

- Characters aren't static profiles — they have versioned state snapshots per chapter/scene
- State includes: location, health, emotional state, knowledge (knows/believes/suspects), relationships
- This is the key differentiator from every existing tool
- When generating scene N, the AI reads the character's state at scene N, not their general profile

### 4. Knowledge Matrix as Consistency Backbone

- A dedicated file tracks who knows what, when they learned it, how they learned it
- Before generating any scene, the AI checks: does this character have access to this information?
- This prevents the #1 fiction consistency failure: characters knowing things they shouldn't

### 5. AI as Constrained Collaborator

- The AI doesn't "write the novel" — it generates scenes within tight constraints
- Constraints: character psychology, current state, world rules, knowledge boundaries
- The user directs, the AI executes within bounds
- Writer's block assistance is grounded in established character/world data, not random suggestions

### 6. Explicit Promise/Payoff Tracking

- Every piece of foreshadowing is logged with its intended payoff
- Every plot thread has a status (open → escalating → climax → resolved)
- Before marking a story complete, unresolved promises and threads are flagged
- This prevents the "loose threads" problem that plagues AI-assisted writing

## Competitive Landscape

| Tool | What It Does | What It Doesn't Do |
|------|-------------|-------------------|
| **Sudowrite** ($1.8M rev) | Prose generation from manuscript context | No structured state, no knowledge tracking, no consistency engine |
| **NovelAI** | Lorebook (keyword-triggered descriptions) | Static entries, no versioned state, no causal tracking |
| **WorldAnvil** | Rich worldbuilding wiki (25+ templates) | Organization only, no AI generation, no consistency checking |
| **Campfire** | 17 modular worldbuilding tools | No AI, no scene-level state management |
| **Plottr** | Visual outlining, character profiles | Static profiles, no AI, no knowledge matrix |
| **Subtxt** | Story structure via Dramatica theory | Prescriptive framework, no per-character state tracking |

**Gap nobody fills**: per-character temporal state + knowledge tracking + causal event chains + constrained AI generation. That's Lorekeeper.

## Market Context

- AI writing tools market: ~$2.3B (2024), growing 17-27% CAGR
- AI book writing segment: ~$2.8B (2024), projected $47B by 2034 (32.6% CAGR)
- Fiction-specific AI tools are undermonetized: Sudowrite leads at $1.8M revenue
- Traditional writing software (Scrivener, Plottr): $261M, growing 5% CAGR
- The money is in the gap between "organization tools" and "AI generation tools"

## Validation Strategy

### Phase 1: Personal Use (Current)

- Build for personal use with Claude Code CLI as the AI layer
- Start with fan fiction to leverage existing canon as a consistency benchmark
- Fan fiction advantages:
  - Pre-built worldbuilding (skip the hardest part)
  - Known character baselines (easy to detect when AI gets it wrong)
  - Brutal community feedback on out-of-character moments (free QA)
  - Isolates the real question: "does the system maintain consistency?"

### Phase 2: CLI-First Workflow

- Create stories via Claude Code CLI
- The AI reads the folder structure, loads relevant context per scene, generates within constraints
- After each scene: AI updates state files, knowledge matrix, timeline
- AI can run consistency checks on demand
- Writer's block: ask the AI "what would this character do?" grounded in their psychology file

### Phase 3: Local Web UI

- React + Tailwind local-serving web app
- Visual story management: create/edit stories, characters, scenes
- Timeline visualization
- Knowledge matrix as an interactive grid
- Consistency dashboard: open issues, unresolved threads, unpaid promises
- Scene editor with side-panel showing relevant character state

### Phase 4: Evaluate Productization

- Based on personal use learnings, decide whether to productize
- If yes: multi-format support (web novels, screenplays, TTRPG campaigns)
- Target audiences: indie authors, web serial writers, game studios managing lore

## Architecture Decisions (for future UI)

- **Storage**: Markdown files on local filesystem (git-tracked)
- **UI**: React + Tailwind, served locally (Vite or Next.js static)
- **AI Layer**: Claude API (direct) for scene generation, consistency checking, suggestions
- **Retrieval**: Custom context assembly — not RAG, but deterministic file selection based on scene metadata
- **No cloud dependency**: Everything runs locally. Stories never leave the user's machine.

## What to Build First

1. Folder structure + markdown templates (DONE)
2. CLAUDE.md with AI collaboration instructions (DONE)
3. Create a sample fan fiction story to test the workflow
4. Iterate on templates based on what's missing during actual use
5. Build CLI commands/scripts for common operations (new story, new character, new scene, consistency check)
6. Once workflow is proven, build the UI

## Key Metrics for Validation

- Can the AI keep characters in-character across 20+ chapters?
- Does the knowledge matrix catch information leaks before they appear in drafts?
- Do world rules get respected without manual enforcement?
- Is the overhead of maintaining state files worth the consistency gain?
- Does the writer's block assistance feel grounded vs. generic?

## Phase 5: Text-to-Visual Adaptation (Manga / Illustrated Stories)

### The Idea

Take text-based stories — fan fiction or original — and convert them into manga-style or illustrated visual narratives. Instead of prose-only output, Lorekeeper produces panel layouts, character visuals, and scene compositions. This turns a writing tool into a visual storytelling tool.

### Why This Works

- Manga/manhwa/webtoon readership dwarfs text fiction readership
- Webtoon (Naver) has 170M+ monthly active users vs. Royal Road's 14M
- Visual content gets 10-50x more engagement on social platforms
- AI image generation is now good enough for consistent character rendering (with the right reference system)
- Lorekeeper's character appearance files + psychology files are exactly the structured data needed to maintain visual consistency across panels

### Story Source Platforms (where to find stories to adapt)

#### Fan Fiction (text-based, candidates for visual adaptation)

| Platform | Size | Content Type | Notes |
|----------|------|-------------|-------|
| **Archive of Our Own (AO3)** | 10M users, 17.2M+ works | Fan fiction only | Largest, most engaged. Marauders HP, MCU, anime fandoms. Nonprofit, no monetization. |
| **Wattpad** | 90M users | Fan fiction + original | Romance/YA dominant. Paid Stories program for top authors. |
| **FanFiction.net** | Legacy, declining | Fan fiction only | Millions of older works. Unmaintained but still a source. |
| **Scribblehub** | Growing | Fan fiction + original | LitRPG, isekai, fantasy. ~40% fanfic. |

#### Original Web Fiction (text-based, candidates for visual adaptation)

| Platform | Size | Content Type | Monetization |
|----------|------|-------------|-------------|
| **Royal Road** | 14M monthly visits | Original only | Patreon links. Top: $79K/mo. LitRPG/progression fantasy dominant. |
| **Webnovel (Qidian)** | Largest by revenue | Original only | Exclusive contracts $200-2K+/mo. Cultivation, urban fantasy. |
| **Tapas** | 1.6M readers | Original (80% comics, 20% prose) | Ad share + tips + premium. |
| **Ream** | Growing | Original | Fiction-native subscriptions. Up to 90% royalties. |
| **Substack** | Niche for fiction | Original | 10% cut. Mostly nonfiction but fiction serialization growing. |

#### Visual Story Platforms (where adapted manga/visual stories would be published)

| Platform | Size | Format | Monetization |
|----------|------|--------|-------------|
| **Webtoon** | 170M+ MAU | Vertical scroll manhwa/webtoon | Ad revenue + Fast Pass (early access) |
| **Tapas** | 1.6M readers | Vertical scroll comics | Ad share + premium + tips |
| **Manga Plus (Shueisha)** | Large | Traditional manga format | Publisher-driven |
| **Pixiv** | 84M+ users | Manga, illustrations | Fanbox (subscriptions) |
| **Instagram/TikTok** | Billions | Short-form visual panels | Audience building → external monetization |
| **Patreon/Ream** | Varies | Any format | Direct subscriptions for visual chapters |

### How It Works with Lorekeeper

1. **Character appearance files already define visual reference** — height, build, hair, clothing, distinguishing marks, mutable vs. locked features
2. **Scene files define composition** — who's present, emotional beats, sensory anchors, key moments
3. **New template needed: `panels.md`** per scene — panel layout, shot type (close-up/wide/action), dialogue placement, visual emphasis
4. **AI image generation** uses character appearance files as consistent reference across all panels
5. **Style guide** per story — art style (manga, manhwa, western comic), line weight, color palette, panel conventions

### Visual Adaptation Pipeline

```
Text Story (any platform) → Import into Lorekeeper → Structure into scenes/characters
    → Generate panel layouts per scene
    → AI generates consistent character visuals from appearance files
    → Compose panels with dialogue from draft
    → Export as vertical scroll (webtoon) or page layout (manga)
```

### What This Unlocks

- **Adapt popular fan fiction into manga** — huge untapped demand. Popular AO3 fics have millions of hits but no visual version.
- **Original stories as webtoons** — Royal Road LitRPG as manhwa is a proven format (Solo Leveling started as a web novel)
- **Cross-format publishing** — same story, text version on Royal Road, manga version on Webtoon
- **Dramatically larger audience** — visual stories reach readers who would never read 100K words of prose

### Key Challenges

- AI image consistency across 100+ panels (same character must look the same every time)
- Panel composition and visual storytelling is a distinct skill from prose writing
- Copyright/licensing for adapting others' fan fiction vs. adapting your own
- Art style consistency across chapters
- Text-to-visual is lossy — prose interiority (thoughts, feelings) doesn't translate directly to panels

## Open Questions

- How much state detail is "enough" vs. diminishing returns? (Too little = inconsistency. Too much = tedious to maintain.)
- Should character state updates be automated (AI infers from draft) or manual (user fills in)?
- How to handle retcons? (User rewrites scene 5, which invalidates state in scenes 6-20)
- Should the consistency checker be a background process or on-demand?
- For fan fiction: how to encode canon knowledge? Full canon dump vs. curated relevant canon?
- File format: pure markdown, or markdown + frontmatter (YAML) for machine-readable fields?
- For visual adaptation: what AI image models maintain character consistency best? (Flux, SDXL + LoRA, Midjourney character reference?)
- Panel layout generation: rule-based templates or AI-composed?
- Legal: can you adapt someone else's fan fiction into manga, or only your own?
- Should Lorekeeper handle the visual pipeline itself or export to dedicated manga tools (Clip Studio Paint, MediBang)?

## Principles

1. **Consistency over creativity** — a consistent story beats a surprising one
2. **Constrain the AI, don't unleash it** — the tool's value is in what context it provides, not in generating more text
3. **Scene-level, not book-level** — atomic units keep context tight and state manageable
4. **Human directs, AI executes** — the user is the author, the AI is the continuity editor
5. **Structured data, not prose blobs** — tables and fields beat paragraphs for machine consumption
6. **Git-trackable, portable, readable** — no proprietary formats, no cloud lock-in
7. **Start narrow, prove the core, then expand** — nail one story format before going broad
