Initialize a new story from templates.

`$ARGUMENTS` is the story name as a slug (e.g., "the-last-hokage"). If not provided, ask the user for a name.

## Step 1 — Create Story Directory

Copy `templates/story/` to `stories/{name}/`.

Verify the copy succeeded by listing the new directory structure.

## Step 2 — Story Foundation (`story.md`)

Ask the user for (or fill from $ARGUMENTS context if provided):
- **Title**: The story's display title
- **Premise**: 1-2 sentence "What if..." statement
- **Genre**: Primary and secondary genre
- **Tone**: Mood, comparison works (e.g., "Alita meets Dark Tower meets Fringe")
- **Theme**: Core thematic question
- **POV strategy**: Single POV, rotating POV, omniscient
- **Target length**: Approximate word count and chapter count
- **Target platform**: Web serial, novel, AO3, etc.

Write these into `stories/{name}/story.md`.

## Step 3 — Story CLAUDE.md

Create `stories/{name}/CLAUDE.md` with:
- Narrative philosophy (what kind of story is this — puzzle-box, linear, character-driven, etc.)
- Design mandates specific to this story
- Structural inspirations
- Chapter ending rules (how hooks should work for this specific story)
- POV discipline rules
- Anything that should persist across all writing sessions for this story

## Step 4 — Direction (`direction.md`)

Based on the premise and target length, draft:
- **Beat sheet** (Save the Cat) with percentage markers
- **Act structure** (3-act or 4-act depending on length)
- **Chapter outline** — one line per chapter: chapter number, beat position, POV, purpose
- **Pacing plan** — tension level (1-10) per chapter
- **Hook map** — hook type per chapter (if the story uses the hook system)

This is a first draft. Tell the user to refine it.

## Step 5 — Core Characters

Ask the user who the main characters are (or suggest based on premise).

For each character:
1. Create the character folder: `stories/{name}/characters/{char-slug}/`
2. Copy from `characters/_template/`
3. Fill in `profile.md` with the basics: name, role, personality type, voice patterns
4. Fill in `psychology.md` with: wound, lie, want, need, secrets
5. Leave appearance, arc, relationships as templates (user runs `/expand-character` later)

## Step 6 — World Rules

Fill in `stories/{name}/world/rules.md` with:
- Physical rules (magic system, technology, etc.)
- Social rules (power structures, cultural norms)
- Hard constraints (things that CANNOT happen in this world)
- Known exceptions and their justification

## Step 7 — Initialize Tracking

Set up:
- `consistency/knowledge-matrix.md` — header row with character names, first secrets
- `consistency/promises.md` — empty with section headers
- `consistency/threads.md` — initial plot threads from the beat sheet
- `consistency/log.md` — empty with header
- `timeline/master.md` — pre-story events that established the status quo

## Step 8 — Scene Template Validation

Ensure `scenes/_template/validation.md` exists with the story's quality checklist.
If the story uses the puzzle-box architecture, include puzzle checks.
If not, create a simpler validation appropriate to the story type.

## Step 9 — Git Setup

1. Create the story trunk branch: `git checkout -b story/{name}`
2. Commit all initialized files
3. Return to main: `git checkout main`
4. Merge the init: `git merge story/{name}`

## Step 10 — Create STATUS.md

Create `stories/{name}/STATUS.md` with:
- Progress: 0 / {total} scenes
- Current act: Act 1
- Next scene: s01 based on direction.md
- Character coverage table
- World building coverage table
- Ideation checklist (what's done, what's remaining)

## Step 11 — Report

```
STORY INITIALIZED: {name}

Title: {title}
Premise: {premise}
Chapters: {count}
Characters: {list}

Files created: {count}
Branch: story/{name} created
Ready to write: Run /story-status to review, then /write-scene

Remaining setup:
- Refine direction.md chapter outline
- Expand character files with /expand-character
- Add world locations and factions as needed
```
