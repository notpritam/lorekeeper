---
about: "Manga page layout library — ASCII templates for panel arrangements, bubble positions, and reading flow."
last_updated: "2026-05-05"
updated_at: "s02"
change: "Layout library created — 15 standard layouts based on manga panel grid patterns"
---

# Manga Page Layouts

Reference each layout by its ID (e.g., `layout: L-A`) in the storyboard.
Reading order: LEFT-TO-RIGHT, TOP-TO-BOTTOM (manhwa convention).

## Bubble Legend

```
[D] = Dialogue bubble (speech)
[N] = Narration caption box (internal monologue / scene-setting)
[S] = SFX text (sound effect, integrated into art)
[W] = Whisper/thought (cloud or borderless bubble)
```

Bubble placement notation: `[D:TL]` = Dialogue at Top-Left of panel.

---

## L-A — Standard Drama (5 panels)

Best for: character introductions, dialogue scenes, establishing + conversation

```
┌──────────────────────────────────┐
│                                  │
│         Frame 1 (wide)           │
│         [N:TL]                   │
│                                  │
├───────────────┬──────────────────┤
│               │                  │
│   Frame 2     │    Frame 3       │
│   [D:TL]      │    [D:TR]        │
│               │                  │
├───────────────┴──────────────────┤
│         Frame 4 (wide)           │
│         [D:TL] [D:TR]            │
├──────────────────────────────────┤
│         Frame 5 (wide)           │
│         [N:BL]                   │
└──────────────────────────────────┘
```

---

## L-B — Tall Focus (6 panels)

Best for: one character dominates + surrounding action/reaction

```
┌──────────┬───────────────────────┐
│          │                       │
│ Frame 1  │     Frame 2           │
│ (tall)   │     [D:TL]            │
│ [N:TL]   ├───────────────────────┤
│          │     Frame 3           │
│          │     [D:TR]            │
├──────────┴───────────────────────┤
│            Frame 4 (wide)        │
│            [D:TL]                │
├──────────┬──────────┬────────────┤
│ Frame 5  │ Frame 6  │            │
│ (small)  │ (small)  │            │
└──────────┴──────────┘            │
                                   │
```

---

## L-C — Reveal (5 panels)

Best for: building tension to a reveal in Frame 4, reaction in Frame 5

```
┌──────────────────────────────────┐
│           Frame 1 (wide)         │
│           [N:TL]                 │
├───────────────────────┬──────────┤
│                       │          │
│       Frame 2         │ Frame 3  │
│       [D:TL]          │ (tall)   │
│                       │          │
├───────────────────────┤          │
│       Frame 4         │          │
│       [D:BL]          │          │
├───────────────────────┴──────────┤
│           Frame 5 (wide)         │
│           [N:BR]                 │
└──────────────────────────────────┘
```

---

## L-D — Diagonal Cut (6 panels)

Best for: action/movement, dynamic scenes, chase sequences

```
┌──────────────────────────────────┐
│           Frame 1 (wide)         │
│           [S:center]             │
├─────────────╲────────────────────┤
│              ╲                   │
│   Frame 2     ╲   Frame 3       │
│   [D:TL]       ╲  [D:TR]        │
│                  ╲               │
├──────────────────╲───────────────┤
│           Frame 4 (wide)         │
│           [D:TL]                 │
├──────────┬──────────┬────────────┤
│ Frame 5  │ Frame 6  │            │
│ [D:BL]   │ [N:BR]   │            │
└──────────┴──────────┴────────────┘
```

---

## L-E — Asymmetric Grid (5 panels)

Best for: contrasting two things, parallel moments, dual perspectives

```
┌──────────────────────────────────┐
│           Frame 1 (wide)         │
│           [N:TL]                 │
├──────────────────┬───────────────┤
│                  │               │
│     Frame 2      │   Frame 3     │
│     (large)      │   [D:TR]      │
│     [D:TL]       │               │
│                  ├───────────────┤
│                  │   Frame 4     │
│                  │   [D:TR]      │
├──────────────────┴───────────────┤
│           Frame 5 (wide)         │
│           [N:BL]                 │
└──────────────────────────────────┘
```

---

## L-F — Tall Right (5 panels)

Best for: character standing/watching while events happen beside them

```
┌───────────────────────┬──────────┐
│       Frame 1         │          │
│       [N:TL]          │          │
├───────────────────────┤ Frame 5  │
│       Frame 2         │ (TALL    │
│       [D:TL]          │  right)  │
├───────────────────────┤          │
│       Frame 3         │          │
│       [D:BL]          │          │
├───────────────────────┤          │
│       Frame 4         │          │
│       [N:BL]          │          │
└───────────────────────┴──────────┘
```

---

## L-G — Impact Center (5 panels)

Best for: a single powerful image dominates, context panels surround

```
┌──────────┬───────────────────────┐
│ Frame 1  │       Frame 2         │
│ (small)  │       [N:TL]          │
│          │                       │
├──────────┴───────────────────────┤
│                                  │
│        Frame 3 (LARGE)           │
│        [D:center]                │
│        [S:BL]                    │
│                                  │
├──────────────────┬───────────────┤
│     Frame 4      │   Frame 5     │
│     [D:BL]       │   [N:BR]      │
└──────────────────┴───────────────┘
```

---

## L-H — Vertical Stack (5 panels)

Best for: quiet introspection, slow pacing, montage sequences

```
┌──────────────────────────────────┐
│         Frame 1 (wide)           │
│         [N:TL]                   │
├──────────────────────────────────┤
│         Frame 2 (wide)           │
│         [D:TL]                   │
├──────────────────────────────────┤
│         Frame 3 (wide)           │
│         [D:TL]                   │
├──────────────────────────────────┤
│         Frame 4 (wide)           │
│                                  │
├──────────────────────────────────┤
│         Frame 5 (wide)           │
│         [N:BL]                   │
└──────────────────────────────────┘
```

---

## L-I — Three-Two Split (5 panels)

Best for: conversation (top 3 shot-reverse-shot) + establishing/reaction (bottom 2)

```
┌──────────┬──────────┬────────────┐
│          │          │            │
│ Frame 1  │ Frame 2  │  Frame 3   │
│ [D:TL]   │ [D:TL]   │  [D:TL]    │
│          │          │            │
├──────────┴──────────┴────────────┤
│                                  │
├──────────────────┬───────────────┤
│                  │               │
│     Frame 4      │   Frame 5     │
│     (large)      │   [N:BR]      │
│     [D:BL]       │               │
└──────────────────┴───────────────┘
```

---

## L-J — Staircase (6 panels)

Best for: progressive reveal, zooming in, time passing

```
┌──────────────────────────────────┐
│         Frame 1 (wide)           │
│         [N:TL]                   │
├──────────────┬───────────────────┤
│   Frame 2    │                   │
│   [D:TL]     │    Frame 3        │
│              │    [D:TR]         │
├──────────────┤                   │
│              ├───────────────────┤
│   Frame 4    │    Frame 5        │
│   [D:BL]     │    [D:BR]         │
├──────────────┴───────────────────┤
│         Frame 6 (wide)           │
│         [N:BL]                   │
└──────────────────────────────────┘
```

---

## L-K — Big Top (4 panels)

Best for: chapter openers, establishing shots, dramatic entrance

```
┌──────────────────────────────────┐
│                                  │
│                                  │
│      Frame 1 (2/3 page)         │
│      [N:TL]                     │
│                                  │
│                                  │
├──────────┬──────────┬────────────┤
│ Frame 2  │ Frame 3  │  Frame 4   │
│ [D:BL]   │ [D:BL]   │  [N:BR]    │
└──────────┴──────────┴────────────┘
```

---

## L-L — Full Splash (1 panel)

Best for: chapter opening, emotional climax, location establishing

```
┌──────────────────────────────────┐
│                                  │
│                                  │
│                                  │
│          FULL PAGE               │
│          [N:TL]                  │
│                                  │
│                                  │
│                         [N:BR]   │
│                                  │
└──────────────────────────────────┘
```

---

## L-M — Close-up Strip (4 panels)

Best for: emotional sequence, eye/face focus, internal struggle

```
┌──────────────────────────────────┐
│         Frame 1 (wide)           │
│         [N:TL]                   │
├──────────────────────────────────┤
│                                  │
│     Frame 2 (wide, thin)         │
│     [W:center] (thought)         │
│                                  │
├──────────────────────────────────┤
│                                  │
│     Frame 3 (wide, TALL)         │
│     [D:TL]                       │
│                                  │
│                                  │
├──────────────────────────────────┤
│     Frame 4 (wide, thin)         │
│     [N:BL]                       │
└──────────────────────────────────┘
```

---

## L-N — Widescreen Cinematic (3 panels)

Best for: landscape moments, journey scenes, contemplative beats

```
┌──────────────────────────────────┐
│                                  │
│     Frame 1 (letterbox wide)     │
│     [N:TL]                       │
│                                  │
├──────────────────────────────────┤
│                                  │
│     Frame 2 (letterbox wide)     │
│     [D:center]                   │
│                                  │
├──────────────────────────────────┤
│                                  │
│     Frame 3 (letterbox wide)     │
│     [N:BL]                       │
│                                  │
└──────────────────────────────────┘
```

---

## L-O — Corner Focus (5 panels)

Best for: one detail demands attention, context around it

```
┌──────────────────┬───────────────┐
│                  │   Frame 2     │
│     Frame 1      │   (small)     │
│     (large)      │   [D:TR]      │
│     [N:TL]       ├───────────────┤
│                  │   Frame 3     │
│                  │   (small)     │
├──────────────────┴───────────────┤
│                                  │
├──────────────────┬───────────────┤
│     Frame 4      │   Frame 5     │
│     [D:BL]       │   [N:BR]      │
└──────────────────┴───────────────┘
```

---

## Layout Selection Guide

| Moment Type | Recommended Layouts |
|-------------|-------------------|
| Chapter opening | L-L (splash), L-K (big top), L-A |
| Dialogue conversation | L-A, L-I, L-E |
| Action/chase | L-D (diagonal), L-J (staircase) |
| Emotional close-up | L-M (strip), L-H (stack) |
| Reveal/twist | L-C (reveal), L-G (impact center) |
| Character watching/observing | L-F (tall right), L-B (tall focus) |
| Quiet introspection | L-H (stack), L-N (widescreen), L-M |
| Montage/time passage | L-H (stack), L-J (staircase) |
| Chapter closing/hook | L-G (impact), L-A (wide ending) |
| Object/detail focus | L-O (corner), L-M (strip) |
| Journey/landscape | L-N (widescreen), L-L (splash) |

## Page Dimensions

Standard manga page: **6.875 x 10.125 inches** (B5 trim)
Digital/webtoon: **800 x 1280 px** per page (or scroll format)
Bleed: **0.125 inches** on all sides for print

We use standard page format (not infinite scroll webtoon).
