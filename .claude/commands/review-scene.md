Review a specific scene for quality, pacing, voice, and consistency.

`$ARGUMENTS` is the scene folder name (e.g., "s01-threshold-night"). If not provided, review the most recently written scene.

## Step 1 — Load Context

Read:
- The scene's `scene.md`, `characters.md`, `references.md`, `draft.md`, `validation.md`
- `stories/{story}/story.md` — tone and POV rules
- `stories/{story}/CLAUDE.md` — story design rules (puzzle architecture, hook system)
- `stories/{story}/direction.md` — find this scene's beat sheet entry (tension target, purpose, hook)
- Each present character's `profile.md`, `psychology.md`, and `arc.md`
- `stories/{story}/consistency/knowledge-matrix.md`
- The previous scene's `draft.md` (for flow continuity)

## Step 2 — Craft Review

Evaluate the draft on these dimensions:

### Opening
- Does the first paragraph hook the reader?
- Does it establish POV, setting, and mood quickly?
- Does it respect the POV character's voice rules from story.md?

### Voice
- Does the POV character's internal monologue match their profile?
- Is the unique POV restriction maintained throughout? (e.g., Kael never names emotions)
- Are speech patterns consistent with character profiles?
- Is the narrative voice consistent with `story.md` tone guidelines?

### Pacing
- Does the scene hit its tension target from `direction.md`?
- Is there a clear goal → conflict → outcome structure?
- Are there dead spots where nothing advances?
- Is the scene the right length for its purpose?

### Show vs Tell
- Flag any instances of telling emotions instead of showing them
- Flag any head-hopping (showing thoughts/feelings of non-POV characters)
- Flag any adverb-heavy dialogue tags
- Flag any exposition dumps (narrator explaining world/backstory)

### Prose Quality
- Repetitive sentence structures
- Overused words or phrases
- Purple prose vs appropriate description
- Dialogue that sounds natural and distinct per character

### Hook Quality
- Does the chapter end on the hook type specified in direction.md?
- Is the hook delivered in the final paragraph (not earlier)?
- Does the chapter NOT resolve cleanly? (Must cut one beat early)
- Is the "reader's wrong assumption" supported by the text?
- Would a first-time reader want to immediately turn the page?

### Puzzle Architecture
- Is at least one foreshadowing seed planted (subtle on first read, visible on re-read)?
- Is at least one double-meaning line present in dialogue?
- Does at least one hidden thread advance that the POV character is unaware of?
- Does the scene secretly set up something that pays off 5+ chapters later?

## Step 3 — Consistency Review

Quick checks against tracking files:
- Knowledge matrix violations in dialogue
- World rule violations
- Timeline consistency with previous scene
- Character behavior vs psychology.md (would this character actually do this given their wound/lie/coping patterns?)
- Arc progression vs arc.md (is this character at the right stage?)

## Step 4 — Report

Print the review in this format:

```
SCENE REVIEW: {scene-name} ({POV})

STRENGTHS:
- {what works well — be specific, quote lines}

ISSUES:
1. [{severity}] {description}
   Line: "{quoted text}"
   Suggestion: {how to fix}

2. ...

PACING: {assessment — too slow/fast/right on target}
VOICE: {assessment — consistent/drift in specific sections}
TENSION: {actual vs target}/10
HOOK: {effective / weak / missing} — {note on type match}
PUZZLE: {seeds planted: Y/N} {double-meaning: Y/N} {hidden thread: Y/N}

VERDICT: {READY TO SHIP / NEEDS REVISION / NEEDS REWRITE}
{1-2 sentence summary of what to prioritize if revising}
```

Do NOT make any edits. This is a review only. The user decides what to act on.
