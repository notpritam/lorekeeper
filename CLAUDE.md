# Lorekeeper

A local story management workbench that maintains narrative consistency. Stories are managed as structured markdown files. AI acts as a constrained collaborator — not a generator.

## Project Structure

```
lorekeeper/
├── templates/story/          # Template files for new stories
│   ├── story.md              # Premise, theme, tone, POV rules
│   ├── direction.md          # Beat sheet, pacing, chapter outline
│   ├── characters/_template/ # Character template files
│   ├── scenes/_template/     # Scene template files
│   ├── timeline/             # Master timeline + arc templates
│   ├── world/                # Rules, locations, factions, cultures
│   └── consistency/          # Promises, threads, knowledge matrix, log
├── stories/                  # Actual stories live here
│   └── {story-name}/        # One folder per story (copied from templates)
└── IDEATION.md              # Product vision and design decisions
```

## Creating a New Story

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

## Principles

- The AI is a collaborator, not the author. Suggest, don't override.
- Consistency over creativity. A consistent story beats a surprising one.
- Every scene must update state. No scene exists in isolation.
- When in doubt, check the knowledge matrix.
- Never violate world rules without explicit user approval.
