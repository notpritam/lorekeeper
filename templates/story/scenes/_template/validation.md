---
about: "Template for scene validation checklists."
last_updated: "2026-05-05"
updated_at: "template"
change: "Template created with reader engagement and puzzle-box architecture sections"
---

# Chapter Validation — Scene {N}

> This file MUST have all checks marked `[x]` before the chapter branch can be merged.

## Structure Checks

- [ ] **POV_SINGLE**: Scene is written from exactly one POV character (or explicitly marked `multi` in scene.md)
- [ ] **POV_KNOWLEDGE**: POV character never references information they don't have (cross-check knowledge-matrix.md)
- [ ] **POV_BIAS**: Narrative voice is colored by this character's psychology (per psychology.md — their wound, lie, and coping patterns are visible)
- [ ] **GOAL_CONFLICT_OUTCOME**: Scene has a clear goal → conflict → outcome (no clean wins — must be yes-but or no-and)
- [ ] **WORD_COUNT**: Chapter is 3,000–4,500 words (target 3,500)
- [ ] **TENSION_MATCH**: Tension level matches (±1) the pacing plan in direction.md

## Puzzle Architecture Checks

- [ ] **HOOK_DEFINED**: Chapter hook section is filled in scene.md (type + hook + hidden function + reader assumption)
- [ ] **HOOK_TYPE_VARIED**: Hook type differs from previous chapter's hook type
- [ ] **SEED_PLANTED**: At least one foreshadowing seed planted (logged in foreshadowing section below)
- [ ] **THREAD_ADVANCED**: At least one hidden thread advanced that the POV character is unaware of
- [ ] **DOUBLE_MEANING**: At least one line of dialogue carries a second meaning (logged below)
- [ ] **WRONG_ASSUMPTION**: Reader is left with a belief about this chapter that is incomplete or wrong (defined in hook section)

## Connection Checks

- [ ] **LINKS_BACKWARD**: Scene references or builds on at least one element from a previous chapter
- [ ] **LINKS_FORWARD**: Scene sets up at least one element that pays off 5+ chapters later
- [ ] **CHARACTER_WEB**: At least one interaction in this chapter has a hidden connection the characters don't know about yet
- [ ] **NO_ORPHAN_DETAILS**: Every named detail (objects, places, people) either connects to existing world/character files OR is tagged as a new element to be tracked

## World Consistency Checks

- [ ] **RULES_RESPECTED**: No violations of world/rules.md (Substrate physics, region rules, corruption mechanics)
- [ ] **TIMELINE_CONSISTENT**: Events fit the timeline (no paradoxes, travel times plausible)
- [ ] **CHARACTER_CONSISTENT**: Behavior matches psychology.md patterns (or deviation is explicitly motivated and noted)

## Craft Checks

- [ ] **NO_CLEAN_RESOLUTION**: Chapter does NOT end on a resolved state — cuts one beat into the next problem
- [ ] **SENSORY_ANCHOR**: Scene has a dominant sensory detail grounding it (not just visual)
- [ ] **SHOW_NOT_TELL**: Emotional states are demonstrated through behavior/dialogue, not narrated directly (exceptions: POV internal monologue, used sparingly)
- [ ] **NO_EXPOSITION_DUMP**: World/backstory information is delivered through action, dialogue, or character thought — never as narrator explanation

## Reader Engagement Checks

- [ ] **COMPETENCE_MOMENT**: At least one character deploys their specific intelligence to solve a problem
- [ ] **HUMOR_OR_WARMTH**: At least one moment of character-voice humor or earned warmth (NOT narrative commentary)
- [ ] **IMPOSTOR_TENSION**: At least one character is performing / hiding their true nature in this scene

## Tracking (fill before marking checks above)

### Seeds Planted This Chapter

| Seed | Target Payoff (chapter/event) | Disguised as |
|------|-------------------------------|--------------|
| | | |

### Threads Advanced

| Thread | From state → To state | Character awareness |
|--------|----------------------|-------------------|
| | | unaware / partial / full |

### Double-Meaning Lines

| Line (quote) | Surface meaning | Hidden meaning |
|--------------|-----------------|----------------|
| | | |

### New Elements Introduced

| Element | Type (person/place/object/concept) | Tracked in (file) |
|---------|--------------------------------------|-------------------|
| | | |

### Substrate Echoes (if present)

<!-- How does each POV character present in this scene perceive the Substrate? -->
<!-- These perceptions should be collectible across chapters — the reader who notices the pattern solves it first. -->

| Character | What they perceive | What it actually is |
|-----------|-------------------|-------------------|
| | | |

---

## Validation Result

- **Total checks**: 23
- **Passed**: 0
- **Status**: `INCOMPLETE`

<!-- STATUS must be one of: INCOMPLETE | PASS | OVERRIDE (with reason) -->
