Run a full consistency audit across the entire story.

If `$ARGUMENTS` is provided, limit the check to that scope (e.g., "knowledge-matrix", "scene s01", "character kael"). Otherwise, check everything.

## Step 1 — Load All Tracking Files

Read:
- `stories/{story}/consistency/knowledge-matrix.md`
- `stories/{story}/consistency/promises.md`
- `stories/{story}/consistency/threads.md`
- `stories/{story}/consistency/log.md`
- `stories/{story}/timeline/master.md`
- `stories/{story}/world/rules.md`
- `stories/{story}/story.md` (POV rules, tone guidelines)
- `stories/{story}/CLAUDE.md` (design rules, hook system)
- `stories/{story}/direction.md` (hook map, foreshadowing map)

## Step 2 — Knowledge Matrix vs Scene Content

For each written scene:
1. Read the scene's `draft.md`
2. For every piece of dialogue or internal thought, verify the character has that knowledge per the matrix
3. Flag any instance where a character references something they shouldn't know yet
4. Flag any instance where a character should know something (per matrix) but acts ignorant

## Step 3 — Character State Continuity

For each character with multiple state files:
1. Read state files in scene order
2. Verify knowledge accumulates correctly (nothing learned then forgotten without reason)
3. Verify emotional arcs are consistent (no sudden mood shifts without cause)
4. Verify relationship changes flow logically between scenes
5. Cross-check against `arc.md` — is the character progressing as planned?

## Step 4 — World Rule Compliance

For each rule in `world/rules.md`:
1. Scan all scene drafts for violations
2. Flag specific lines that break rules
3. Suggest fixes

## Step 5 — Promise Tracking

For each promise in `promises.md`:
1. Verify the plant scene actually contains the foreshadowing
2. If the payoff scene has been written, verify it pays off correctly
3. Flag any promises with no planned payoff
4. Flag any payoffs that reference non-existent plants
5. Cross-check against direction.md foreshadowing map — are we on track?

## Step 6 — Thread Integrity

For each thread in `threads.md`:
1. Verify the activation scene introduces the thread
2. Check progression across scenes — does it advance logically?
3. Flag stalled threads (no advancement in 3+ scenes after activation)
4. Flag threads with no resolution target

## Step 7 — Timeline Sanity

1. Verify all events in `timeline/master.md` are in chronological order
2. Cross-check scene events against timeline entries
3. Flag any temporal impossibilities (character in two places at once, events out of order)
4. Verify character ages and time references are consistent

## Step 8 — POV Rule Compliance

For each scene draft:
1. Verify the POV character matches what `direction.md` specifies for that chapter
2. Flag any head-hopping (showing thoughts/feelings of non-POV characters)
3. Flag telling instead of showing for the POV character's emotions
4. Verify the character's unique POV restriction is maintained (from story.md)
5. Check voice consistency against POV rules (vocabulary, sentence structure, biases)

## Step 9 — Hook & Puzzle Architecture

For each written chapter:
1. Verify the hook type matches direction.md's hook map
2. Verify no two consecutive chapters use the same hook type
3. Verify the chapter does NOT end on a clean resolution
4. Check that at least one double-meaning line exists (from references.md)
5. Verify at least one foreshadowing seed is planted per chapter
6. Check that the reader's "wrong assumption" (from scene.md) is supported by the text

## Step 10 — Log and Report

Update `consistency/log.md` with all findings. Use this format per issue:

```
### Issue {N} — {severity: CRITICAL/MAJOR/MINOR}
- **Scene**: {scene}
- **Category**: {knowledge/world-rules/timeline/POV/hooks/promises/threads}
- **Description**: {what's wrong}
- **Evidence**: {quote from the text}
- **Fix**: {suggested resolution}
- **Status**: OPEN
```

Clear any previously logged issues that are now resolved (mark as RESOLVED with date).

Print summary:
```
CONSISTENCY AUDIT: {story}

Scenes checked: {N}
Issues found: {critical} critical, {major} major, {minor} minor
Issues resolved since last check: {N}

{list each issue with one-line description}

PUZZLE INTEGRITY:
- Foreshadowing map: {on track / gaps found}
- Hook variation: {pass / violations}
- Double-meaning coverage: {pass / missing in scenes X, Y}

Run /story-status for full overview.
```
