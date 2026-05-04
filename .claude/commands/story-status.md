Assess the current state of the story and recommend what to do next.

## Steps

1. **Identify the active story.** If `$ARGUMENTS` is provided, use that as the story name. Otherwise, check `stories/` for available stories. If only one exists, use it. If multiple, ask which one.

2. **Read STATUS.md** in `stories/{story}/STATUS.md` for the quick overview — progress, last scene, next scene, open issues, character coverage, world building gaps.

3. **Check git state:**
   - What branch are we on? (main / story trunk / chapter branch)
   - Any uncommitted changes?
   - Any unmerged chapter branches?

4. **Verify STATUS.md is accurate** by cross-checking:
   - Count actual scene folders in `stories/{story}/scenes/` (exclude `_template`)
   - Read `consistency/log.md` for any issues not reflected in STATUS.md
   - Check `feedback/notes.md` for user feedback that hasn't been addressed
   - Scan character state folders — which characters have state files for which scenes
   - Check for any validation.md files with `INCOMPLETE` status (unfinished chapters)

5. **Read `direction.md`** to understand where the next scene sits in the beat sheet. Quote the specific chapter entry for the next scene, including its hook type and hidden function.

6. **Read story-level `CLAUDE.md`** for design rules that apply to the next scene.

7. **Report** in this format:

   ```
   STORY STATUS: {title}
   Progress: {X}/{total} scenes | Act {N} | ~{words} words
   Branch: {current git branch}

   LAST SCENE: {scene-name} ({POV})
   {1-2 sentence summary}

   NEXT SCENE: {scene-name} ({POV})
   Beat: {beat sheet position}
   Purpose: {what this scene accomplishes}
   Hook: {type} — {one-line hook content}
   Characters needed: {list}
   Tension: {target}/10

   BLOCKING ISSUES: {count}
   {list each with severity}

   GAPS TO FILL:
   - Characters: {which files are still template}
   - World: {which files are still template}
   - Validation: {any incomplete validation files}

   SUGGESTED ACTION:
   {What to do right now — fix issues, expand characters, or write the next scene}
   {Include the exact command to run}
   ```

8. If STATUS.md is outdated or missing, **create/update it** based on what you found.

9. Do NOT start writing or creating anything else. This skill is read-only assessment. Tell the user what command to run next.
