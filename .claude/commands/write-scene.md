Write the next scene for the story. This is the core creative workflow.

If `$ARGUMENTS` is provided, use it as the scene slug (e.g., "threshold-night"). Otherwise, read STATUS.md to determine what the next scene should be.

## Phase 0 — Git Branch

1. Determine the story name and scene number
2. Ensure you're on the correct story trunk branch (e.g., `story/rift-cities`)
3. Create a chapter branch: `git checkout -b chapter/s{NN}-{slug}`
4. All work happens on this branch until validation passes

## Phase 1 — Context Loading

Read ALL of these before writing a single word of prose:

1. `stories/{story}/STATUS.md` — what scene number we're on, what happened last
2. `stories/{story}/story.md` — tone, POV rules, theme, voice guidelines
3. `stories/{story}/CLAUDE.md` — story-specific design rules (puzzle architecture, hook system, etc.)
4. `stories/{story}/direction.md` — find the beat sheet entry for THIS scene. Note: tension level, purpose, hook type, hook content, hidden function, and reader misdirection.
5. `stories/{story}/consistency/knowledge-matrix.md` — who knows what. This is the #1 constraint on dialogue.
6. `stories/{story}/consistency/promises.md` — any foreshadowing to plant or pay off in this scene
7. `stories/{story}/consistency/threads.md` — which threads activate or advance here
8. The previous scene's `draft.md` — for continuity of tone and narrative flow
9. For EACH character present in this scene:
   - `characters/{name}/profile.md` — personality, voice, mannerisms
   - `characters/{name}/psychology.md` — wound, lie, want, need, secrets
   - `characters/{name}/arc.md` — where they are in their progression at this point
   - `characters/{name}/relationships.md` — dynamics with others present
   - `characters/{name}/state/{latest}.md` — their current emotional/knowledge state
10. `stories/{story}/world/rules.md` — hard constraints that cannot be violated
11. Any relevant `world/factions/` or `world/locations/` files

If any character file is still a template, STOP and tell the user to run `/expand-character {name}` first.

## Phase 2 — Scene Folder Creation

Create `stories/{story}/scenes/s{NN}-{slug}/` with the correct auto-numbered prefix.

Copy all template files from `scenes/_template/` into the new folder.

## Phase 3 — Scene Brief (`scene.md`)

Write the scene brief using the Swain Scene-Sequel model:
- **Goal**: What the POV character wants in this scene
- **Conflict**: What opposes them
- **Outcome**: How it resolves (usually a disaster or partial success — yes-but / no-and)
- **Purpose**: What the reader learns or feels
- **Pacing**: Tension level, beat position
- **Sensory anchor**: The dominant sensory detail grounding this scene
- **Opening hook**: First line or image

**Chapter Hook section** (MANDATORY — from direction.md hook map):
- **Hook Type**: Must match direction.md (revelation / hitchcock-bomb / mid-action-sever / question / emotional-betrayal / kishōtenketsu-turn / pov-switch / ticking-clock)
- **The Hook**: What the reader is left with
- **What it secretly sets up**: Deeper function for the puzzle
- **Reader's wrong assumption**: What they'll THINK vs what's actually true

## Phase 4 — Characters Present (`characters.md`)

List every character in the scene with:
- What they KNOW entering this scene (from knowledge matrix)
- What they LEARN during this scene
- What they're HIDING
- Their emotional state entering and exiting
- Which relationship dynamics are active

## Phase 5 — References (`references.md`)

Document:
- Foreshadowing being planted (with target payoff chapter)
- Foreshadowing being paid off (with source chapter)
- Thread activations or advancements
- World rule applications
- **Double-meaning lines** (at least one — surface meaning + hidden meaning)
- **Seeds planted** (at least one — disguised as what?)

## Phase 6 — Draft (`draft.md`)

Write the actual prose. Follow these rules:
- **Strict POV**: Only show what the POV character can perceive, think, and feel
- **Voice**: Must match the character's POV rules from story.md (sentence structure, vocabulary, biases, unique restrictions)
- **Show, don't tell**: Especially emotions. Follow the character's unique restriction (e.g., Kael never NAMES emotions)
- **Knowledge discipline**: No character may reference information they don't have per the knowledge matrix
- **Plant foreshadowing**: As documented in references.md — subtle enough for first read, visible on re-read
- **Hit tension target**: From direction.md pacing plan
- **End on the hook**: The last paragraph must deliver the chapter hook defined in scene.md. Cut one beat early — never resolve cleanly.
- **Target 3,000–4,000 words** per chapter (hard minimum 3,000 for validation)
- **At least one double-meaning line**: Dialogue that means one thing on surface, another in the puzzle architecture
- **Sensory grounding**: Use the sensory anchor. This isn't a visual-only story.
- **No exposition dumps**: World/backstory delivered through action, dialogue, or POV thought — never narrator explanation.

## Phase 7 — Validation (`validation.md`)

Fill the validation checklist:
1. Check each of the 23 items against your draft
2. Fill the tracking tables (seeds planted, threads advanced, double-meaning lines, new elements)
3. Mark all passing checks `[x]`
4. Set status to `PASS` if all checks pass, or note which need revision
5. Run `bash scripts/validate-chapter.sh stories/{story}/scenes/s{NN}-{slug}/validation.md` to confirm

## Phase 8 — Wrap Up

After writing and validating:
1. Commit all scene files on the chapter branch
2. Print a summary: word count, characters featured, key events, foreshadowing planted, hook delivered
3. Tell the user to run `/update-state s{NN}-{slug}` to update all tracking files
4. After update-state completes: merge chapter branch to story trunk if validation passes
5. Do NOT update STATUS.md or consistency files yourself — that's `update-state`'s job
