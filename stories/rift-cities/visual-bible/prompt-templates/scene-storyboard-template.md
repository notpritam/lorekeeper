---
about: "Template for per-scene visual storyboards — panel-by-panel manga conversion with dialogue + prompts."
last_updated: "2026-05-05"
updated_at: "s02"
change: "Updated with dialogue/narration/SFX fields, panel positioning, page layout, manga assembly notes"
---

# Scene Storyboard Template

## How to Use

Each scene gets a `visuals.md` file in its scene folder. This file is the COMPLETE blueprint for converting a chapter to manga — it contains:
- Image generation prompts (for AI art tools)
- Dialogue text (for speech bubbles)
- Narration text (for caption boxes)
- SFX text (for sound effects)
- Panel positions (for page layout)

## Panel Structure

```markdown
## Page [N] — [Page Theme/Beat]

### Panel [N.1] — [beat name] ([panel size]: FULL PAGE / half page / standard / small)

- **Shot**: [shot type from style-guide.md]
- **Characters**: [who is visible, what they're doing]
- **Expression**: [emotional state, specific facial/body cues]
- **Background**: [location block reference + specific details for this moment]
- **Lighting**: [light sources, color temperature, mood]
- **Key detail**: [the one thing the eye must go to]
- **Narrative moment**: [which paragraph/beat from draft.md this covers]

**Dialogue:**
> CHARACTER_NAME: "Line of dialogue here."
> CHARACTER_NAME: "Second line if needed."

**Narration:**
> Internal monologue or narrative caption text here. This goes in a rectangular caption box.

**SFX:**
> (sound effect description — e.g., "CRACK" or "tap tap tap")

**Full prompt:**
> [style block], [character identity block(s)], [expression/pose], [outfit state], [location block], [lighting], [shot type], [atmosphere], [key detail]

**Negative:**
> [standard negative + scene-specific exclusions]

**Panel position:** Page [N], [position on page], [size]
```

## Text Placement Rules

### Dialogue (speech bubbles)
- Extracted from the prose draft — adapted to manga-natural pacing
- Max 2-3 bubbles per panel
- Max 2 short lines per bubble
- Place bubbles so they don't cover the key detail
- Reading order: left-to-right, top-to-bottom

### Narration (caption boxes)
- POV character's internal thoughts or scene-setting narration
- Rectangular boxes, placed at panel top or bottom edges
- Keep SHORT — one sentence max per panel. Manga favors showing over telling.
- Use sparingly — maybe 30% of panels have narration

### SFX (sound effects)
- Integrated INTO the art where possible (add to generation prompt)
- Or overlaid as stylized text in assembly
- Only for impactful sounds — not every footstep

### When to use NO text
- Emotional close-ups (let the expression speak)
- Action sequences (let movement carry it)
- Establishing shots (atmosphere over information)
- The "beat" panel after a reveal (silence = impact)

## Panel Count Guidelines

| Chapter Tension | Panels per Page | Total Pages | Total Panels |
|-----------------|-----------------|-------------|--------------|
| Low (1-3) | 3-4 | 18-22 | 60-75 |
| Medium (4-6) | 4-5 | 20-25 | 80-100 |
| High (7-8) | 5-6 | 22-28 | 100-130 |
| Crisis (9-10) | 5-7 | 25-30 | 120-150 |

## Panel Type Ratios (per chapter)

- **Full page (splash)**: 1-3 per chapter (establishing shots, emotional peaks)
- **Half page**: 3-5 (key beats, reveals, transitions)
- **Standard panels**: Majority (dialogue, action, progression)
- **Small panels**: 10-15 (reaction shots, details, pacing beats)

## Required Panels for Every Chapter

1. **Opening splash or establishing** — sets location, time, mood
2. **Character introduction panel** — first clear shot of POV character
3. **Tension peak** — the moment of highest conflict
4. **The Hook panel** — final panel, chapter-ending beat (always high impact)
5. **At least one detail/object panel** — the sensory anchor or key prop
6. **At least one silent panel** — no text, pure visual storytelling

## Page Layout Patterns

### Standard Page (4 panels)
```
┌─────────────────────┐
│    Panel 1 (wide)   │
├──────────┬──────────┤
│ Panel 2  │ Panel 3  │
├──────────┴──────────┤
│    Panel 4 (wide)   │
└─────────────────────┘
```

### Dialogue-Heavy Page (5 panels)
```
┌──────────┬──────────┐
│ Panel 1  │ Panel 2  │
├──────────┼──────────┤
│ Panel 3  │ Panel 4  │
├──────────┴──────────┤
│      Panel 5        │
└─────────────────────┘
```

### Impact Page (3 panels)
```
┌─────────────────────┐
│                     │
│  Panel 1 (2/3 page)│
│                     │
├──────────┬──────────┤
│ Panel 2  │ Panel 3  │
└──────────┴──────────┘
```

### Full Splash (1 panel)
```
┌─────────────────────┐
│                     │
│                     │
│     FULL PAGE       │
│                     │
│                     │
└─────────────────────┘
```

## Prompt Assembly Order

```
black and white manga illustration, ink linework, screentone shading + [Character identity block] + [Expression/action] + [Outfit details if different from default] + [Location block] + [Lighting/shadow contrast] + [Shot type/composition] + [Key focal element] + no color
```

## Consistency Rules

1. Same character in same chapter = identical identity block, only expression/pose changes
2. Same location in same chapter = identical location block, only lighting/details change
3. Outfit only changes if the story says it does
4. Lighting progression must be continuous (if darker each panel, maintain that progression)
5. Injuries/damage accumulate — once something is torn/dirty, it stays that way
6. Dialogue must NEVER give a character information they don't have (matches knowledge matrix)

## Adapting Prose to Manga Dialogue

The prose draft contains internal monologue and described conversations. When converting:

| Prose Form | Manga Form |
|-----------|-----------|
| "He thought about X" | Narration caption: "X lingered..." |
| "She said Y" | Dialogue bubble: "Y" |
| A full paragraph of description | 1-2 panels with NO text (show it) |
| Internal debate (paragraph) | 2-3 panels alternating narration + expression changes |
| Action sequence (paragraph) | 3-5 panels, minimal text, dynamic shots |

**Golden rule:** If it can be SHOWN, don't write it. Manga is visual-first.
