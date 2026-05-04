# Lorekeeper

A local story management workbench that maintains narrative consistency. Stories are managed as structured markdown files. AI acts as a constrained collaborator — not a generator.

## Quick Start — Every Session

1. Run `/story-status` to see where the story is
2. Follow its recommended action — typically one of the commands below

## Workflow Commands

| Command | Purpose |
|---------|---------|
| `/story-status` | Assess progress, git state, show next scene + hook, list issues |
| `/write-scene {slug}` | Full scene creation workflow (branch → context → brief → draft → validate) |
| `/update-state {scene}` | Post-write: update states, knowledge matrix, promises, threads, timeline, merge branch |
| `/check-consistency` | Full audit: knowledge, world rules, POV, hooks, puzzle architecture |
| `/review-scene {scene}` | Quality/pacing/voice/hook review of a scene |
| `/expand-character {name}` | Fill in template files (appearance, arc, relationships) |
| `/story-init {name}` | Bootstrap a new story from templates (includes git branch + validation setup) |

**Standard writing loop**:
```
/story-status → /write-scene {slug} → /review-scene {slug} → /update-state {slug} → /check-consistency
```

Each `/write-scene` creates a chapter branch. `/update-state` merges it to the story trunk after validation passes.

## Git Workflow

Each chapter is written on its own branch and merged to the story trunk after validation passes.

```
main                          ← project root (ideation, templates, tooling)
  └── story/{name}            ← story trunk (protected — validated chapters only)
      └── chapter/s{NN}-slug  ← chapter work branch (WIP commits allowed)
```

**Pre-commit hook** (`scripts/validate-chapter.sh`) blocks merges to protected branches unless the chapter's `validation.md` passes all 20 checks. WIP commits on chapter branches are free.

See per-story CLAUDE.md for story-specific branching rules.

## Project Structure

```
lorekeeper/
├���─ .claude/commands/         # Workflow skills (the commands above)
├── templates/story/          # Template files for new stories
├── stories/                  # Actual stories live here
│   └── {story-name}/
│       ├── STATUS.md         # Living progress tracker (read this first)
│       ├── story.md          # Premise, theme, tone, POV rules
│       ├── direction.md      # Beat sheet, pacing, chapter outline
│       ├── characters/       # One folder per character
│       ├── scenes/           # One folder per scene (s01-slug, s02-slug, ...)
│       ├── timeline/         # Master timeline + arc tracking
│       ├── world/            # Rules, locations, factions, cultures
│       ├── consistency/      # Promises, threads, knowledge matrix, log
│       └── feedback/         # User notes and feedback (notes.md)
└── IDEATION.md
```

## STATUS.md

Every story has a `STATUS.md` at its root. This is the **single source of truth** for:
- How many scenes are written
- What was written last and what comes next
- Open consistency issues
- Character and world building coverage gaps
- User feedback that hasn't been addressed

**Read STATUS.md first in every session.** Update it via `/update-state` after writing.

## Creating a New Story

Use `/story-init {name}` or manually:

1. Copy `templates/story/` to `stories/{story-name}/`
2. Fill in `story.md` first (premise, theme, tone)
3. Create character folders by copying `characters/_template/` to `characters/{name}/`
4. Create scene folders by copying `scenes/_template/` to `scenes/s{N}-{slug}/`
5. Create arc files by copying `timeline/arcs/_template.md` to `timeline/arcs/arc-{N}-{name}.md`
6. Create location files by copying `world/locations/_template.md`
7. Create faction files by copying `world/factions/_template.md`

## AI Collaboration Rules

### Context Loading for Scene Generation
When generating or reviewing a scene, load these files:
1. `story.md` — tone, POV rules, theme
2. The scene's own `scene.md` and `characters.md`
3. Each present character's `profile.md`, `psychology.md`, and latest `state/` file
4. `world/rules.md` — hard constraints
5. `consistency/knowledge-matrix.md` — who knows what
6. Relevant entries from `consistency/promises.md` and `threads.md`

### After Writing a Scene
1. Update `state/` files for all characters whose state changed
2. Update `consistency/knowledge-matrix.md` if any character learned something
3. Update `consistency/promises.md` if foreshadowing was planted or paid off
4. Update `consistency/threads.md` with thread progress
5. Update `timeline/master.md` with events
6. Run a consistency check against `world/rules.md`

### Consistency Checking
When asked to check consistency:
1. Read all character state files and verify knowledge matrix matches
2. Cross-check scene events against timeline for chronological sense
3. Verify no character references information they don't have yet
4. Check all world rules against scene content
5. Verify all open promises have planned payoffs
6. Verify all threads have target resolutions
7. Log any issues in `consistency/log.md`

### Writer's Block Assistance
When asked for help/suggestions:
- Read the character's `psychology.md` to suggest behavior consistent with their wound/lie/need
- Read `direction.md` to suggest scenes that advance the beat sheet
- Read `consistency/threads.md` to suggest thread advancement
- Read `consistency/promises.md` to suggest payoff opportunities
- Always ground suggestions in established character and world data

### User Feedback
- Check `feedback/notes.md` if it exists — contains user notes on plot, pacing, inconsistencies, and creative direction
- Feedback should influence creative decisions (e.g., "more tension in Itachi's monologue" affects how you write his POV)
- When feedback conflicts with the beat sheet, ask the user which takes priority

## Principles

- The AI is a collaborator, not the author. Suggest, don't override.
- Consistency over creativity. A consistent story beats a surprising one.
- Every scene must update state. No scene exists in isolation.
- When in doubt, check the knowledge matrix.
- Never violate world rules without explicit user approval.
