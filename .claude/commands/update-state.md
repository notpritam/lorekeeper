Update all tracking and state files after a scene has been written.

If `$ARGUMENTS` is provided, use it as the scene folder name (e.g., "s01-threshold-night"). Otherwise, find the most recently created scene folder in `stories/{story}/scenes/`.

## Step 1 — Read the Scene

Read ALL files in the scene folder:
- `scene.md` — the brief (goal, conflict, outcome, hook)
- `characters.md` — who was present, what they learned
- `references.md` — foreshadowing planted/paid, threads advanced, double-meaning lines
- `draft.md` — the actual prose
- `validation.md` — ensure status is PASS before proceeding

If validation.md status is not PASS or OVERRIDE, STOP. Tell the user to fix validation issues first.

## Step 2 — Character State Files

For EACH character who appeared in the scene:

1. Read their latest `state/` file (or `_template.md` if first appearance)
2. Create `stories/{story}/characters/{name}/state/s{NN}.md` with updated:
   - **Situation**: Where are they now? Physical/emotional state after the scene
   - **Knowledge**: What do they now know/believe/suspect? What changed?
   - **Relationships**: Any shifts in how they see other characters?
   - **Internal arc**: Where are they on their wound→need journey? (Reference arc.md milestones)
   - **Possessions/resources**: Anything gained or lost?
   - **Secrets**: Any secrets pressured, partially revealed, or fully exposed?

Only create state files for characters whose state actually changed. If a character was present but unchanged, skip them.

## Step 3 — Knowledge Matrix

Read `consistency/knowledge-matrix.md`. For each piece of information that was revealed, transferred, or discovered in this scene:
- Update the relevant character's knowledge status
- Add the scene reference (e.g., "learned in s01")
- Verify no character was given information they shouldn't have
- Track what the READER now knows vs. what each character knows (puzzle architecture)

## Step 4 — Promises

Read `consistency/promises.md`.
- Add any new foreshadowing planted in this scene (from `references.md`)
- Mark any promises that were paid off, with the payoff scene reference
- Note the promise type: subtle (first-read invisible), hidden (visible on re-read), or overt
- Include the "disguised as" field — what does the reader THINK this detail means?

## Step 5 — Threads

Read `consistency/threads.md`.
- Update thread status for any threads that advanced
- Note the specific scene event that advanced the thread
- If a new thread was introduced, add it with target resolution
- Track threads the POV character is UNAWARE of that advanced in their scene

## Step 6 — Timeline

Read `timeline/master.md`.
- Add events from this scene in chronological order
- Include character actions that have timeline significance
- Note in-world time elapsed since previous scene

## Step 7 — Consistency Check (Quick)

Do a fast scan:
- Does the draft violate any entry in `world/rules.md`?
- Does any character in the draft reference information they don't have per the updated knowledge matrix?
- Are there any continuity breaks with the previous scene?
- Does the hook type differ from the previous chapter's hook type?
- Does the chapter end without clean resolution?
- Log any issues found in `consistency/log.md`

## Step 8 — Update STATUS.md

Update `stories/{story}/STATUS.md`:
- Increment scenes written count
- Update "Last Scene Written" with this scene's info
- Update "Next Scene" by reading `direction.md` for the next beat
- Update character state coverage table
- Add any new consistency issues found
- Remove resolved issues
- Update word count (sum all draft.md files)

## Step 9 — Git Merge (if on chapter branch)

If currently on a chapter branch (`chapter/s{NN}-*`):
1. Commit all updated tracking files on the chapter branch
2. Switch to story trunk branch (e.g., `story/rift-cities`)
3. Merge the chapter branch: `git merge chapter/s{NN}-{slug}`
4. The pre-commit hook will validate — if it passes, the merge succeeds
5. If it fails, stay on the chapter branch and report what needs fixing

## Step 10 — Report

Print a summary:
```
STATE UPDATE COMPLETE: {scene-name}

Characters updated: {list with state file names}
Knowledge matrix: {N} changes
Promises: {N} planted, {N} paid off
Threads: {N} advanced
Timeline: {N} events added
Consistency issues: {N} found, {N} resolved

Git: merged chapter/s{NN}-{slug} → story/{story-name}
STATUS.md updated. Run /story-status to review.
```
