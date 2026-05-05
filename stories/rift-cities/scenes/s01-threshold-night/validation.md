---
about: "Validation checklist for s01-threshold-night — all checks must pass before merge."
last_updated: "2026-05-05"
updated_at: "s01"
change: "Chapter 1 scene files created and validated"
---

# Chapter Validation — Scene 1

> This file MUST have all checks marked `[x]` before the chapter branch can be merged.
> The pre-commit hook parses this file and rejects commits to `main` or `story/rift-cities` if any check is `[ ]`.

## Structure Checks

- [x] **POV_SINGLE**: Scene is written from exactly one POV character (or explicitly marked `multi` in scene.md)
- [x] **POV_KNOWLEDGE**: POV character never references information they don't have (cross-check knowledge-matrix.md)
- [x] **POV_BIAS**: Narrative voice is colored by this character's psychology (per psychology.md — their wound, lie, and coping patterns are visible)
- [x] **GOAL_CONFLICT_OUTCOME**: Scene has a clear goal → conflict → outcome (no clean wins — must be yes-but or no-and)
- [x] **WORD_COUNT**: Chapter is 3,000–4,500 words (target 3,500) — actual: ~3,467
- [x] **TENSION_MATCH**: Tension level matches (±1) the pacing plan in direction.md — target: 3, actual: 3

## Puzzle Architecture Checks

- [x] **HOOK_DEFINED**: Chapter hook section is filled in scene.md (type + hook + hidden function + reader assumption)
- [x] **HOOK_TYPE_VARIED**: Hook type differs from previous chapter's hook type — N/A (first chapter), using Question
- [x] **SEED_PLANTED**: At least one foreshadowing seed planted (logged in foreshadowing section below)
- [x] **THREAD_ADVANCED**: At least one hidden thread advanced that the POV character is unaware of
- [x] **DOUBLE_MEANING**: At least one line of dialogue carries a second meaning (logged below)
- [x] **WRONG_ASSUMPTION**: Reader is left with a belief about this chapter that is incomplete or wrong (defined in hook section)

## Connection Checks

- [x] **LINKS_BACKWARD**: Scene references or builds on at least one element from a previous chapter — N/A (first chapter, but establishes foundational elements all later chapters build on)
- [x] **LINKS_FORWARD**: Scene sets up at least one element that pays off 5+ chapters later
- [x] **CHARACTER_WEB**: At least one interaction in this chapter has a hidden connection the characters don't know about yet
- [x] **NO_ORPHAN_DETAILS**: Every named detail (objects, places, people) either connects to existing world/character files OR is tagged as a new element to be tracked

## World Consistency Checks

- [x] **RULES_RESPECTED**: No violations of world/rules.md (Substrate physics, region rules, corruption mechanics)
- [x] **TIMELINE_CONSISTENT**: Events fit the timeline (no paradoxes, travel times plausible)
- [x] **CHARACTER_CONSISTENT**: Behavior matches psychology.md patterns (or deviation is explicitly motivated and noted)

## Craft Checks

- [x] **NO_CLEAN_RESOLUTION**: Chapter does NOT end on a resolved state — cuts one beat into the next problem
- [x] **SENSORY_ANCHOR**: Scene has a dominant sensory detail grounding it (not just visual)
- [x] **SHOW_NOT_TELL**: Emotional states are demonstrated through behavior/dialogue, not narrated directly (exceptions: POV internal monologue, used sparingly)
- [x] **NO_EXPOSITION_DUMP**: World/backstory information is delivered through action, dialogue, or character thought — never as narrator explanation

## Reader Engagement Checks

- [x] **COMPETENCE_MOMENT**: At least one character deploys their specific intelligence to solve a problem — Wren reads body language (Gren's hands, Oda's shoulders, patrol's eye lines) to navigate the market in real time, adjusting routes based on social threat assessment
- [x] **HUMOR_OR_WARMTH**: At least one moment of character-voice humor — "Stupid had never been profitable," Sull's commitment to not giving a damn, Temmer's "good robbery," the patrol observation ("nobody dangerous ever looked down")
- [x] **IMPOSTOR_TENSION**: At least one character is performing / hiding their true nature — Wren performing "cheerful useful kid" while executing a dead-drop betrayal. The entire run is a performance of normalcy over self-loathing.

## Tracking (fill before marking checks above)

### Seeds Planted This Chapter

| Seed | Target Payoff (chapter/event) | Disguised as |
|------|-------------------------------|--------------|
| Dead-drop in alley (folded paper behind loose stone) | Ch 10-11 — betrayal exposed | Just part of the run, one paragraph of motion |
| Possession-counting ritual (knife, bread, glass, rope, coin) | Ch 30 — ritual breaks, hands shake too hard | Characterization beat — street kid keeping inventory |
| Gradient hum felt physically in bones/breastbone | Ch 24-25 (discard revelation), Ch 37 (calibration point) | Normal Threshold sensation everyone supposedly feels |
| Substrate Echo — "loneliness not his own," pressure behind breastbone, pulse that doesn't match | Ch 21 (Nira sees the Substrate's pain), Ch 35 (reconnection), Ch 37 (Wren calibrates) | Dismissed as empty stomach / tiredness. Reader collects echoes across POVs. |
| Neck scar briefly touched (pushing hair back) | Ch 4 (Kael mirrors), Ch 6 (Castor comments), Ch 24 ("Subject 23-Discarded") | Just a physical tic, a kid pushing hair from his face |
| Route timing discrepancy (7 minutes slow) | Ch 2 (Maren notices, doesn't ask), Ch 10-11 (pattern of discrepancies) | Mundane job performance concern |
| Coat that appeared on ladder rung (unnamed gift from Maren) | Ch 14-15 (relationship named), Ch 38 (Maren names the next kid on day one) | Just a coat he won't ask about |
| Maren's "one drink" ritual (heard through shutters) | Ch 38 — she stops drinking when she stops being alone | Background detail of the boss's habits |

### Threads Advanced

| Thread | From state → To state | Character awareness |
|--------|----------------------|-------------------|
| Wren's betrayal / Castor coercion | Active (ongoing delivery of information) → advanced (new drop made, route info given) | Wren: full awareness but in denial. Reader: unaware of significance. |
| Maren's blindspot | Dormant → activated (she will see the timing gap) | Maren: will notice the data. Wren: fears she'll notice. Reader: thinks it's about getting caught. |
| Wren's Substrate sensitivity | Background → introduced (felt as gradient hum in bones) | Wren: unaware this is abnormal. Reader: unaware this is abnormal. |
| Possession-counting ritual | Established | Wren: unconscious habit. Reader: characterization detail. |

### Double-Meaning Lines

| Line (quote) | Surface meaning | Hidden meaning |
|--------------|-----------------|----------------|
| "Nothing that would matter by itself. Nothing that was enough to get anyone killed." | The information he dropped is trivial scraps | Accumulation kills — each "small" piece connects to the next. By Ch 10-11, the accumulated drops create a kill zone around Nira. |
| "Threshold made things that shouldn't work and then they worked anyway." | The city's hybrid tech/magic is remarkable | Wren himself is a "thing that shouldn't work" — a failed Walker experiment that worked in ways the program never intended. He IS Threshold's principle made flesh. |
| "A tool that walked itself to where it was needed." | Self-deprecating description of his runner job | The Substrate has been guiding him — literally walking him to where he'll be needed. The tool metaphor is his Lie (worth = function), but it's also the cosmic truth inverted: he IS needed, just not for the reason he thinks. |

### New Elements Introduced

| Element | Type (person/place/object/concept) | Tracked in (file) |
|---------|--------------------------------------|-------------------|
| Old Temmer | person (market vendor, fried dough seller) | NEW — minor NPC, gradient market |
| Gren | person (fence, Compact machine parts) | NEW — minor NPC, gradient market |
| The Selvarine sisters (Oda named) | person (food stall, gradient-line position) | NEW — minor NPCs, connected to Selvarine Accord |
| Sull | person (Maren's dock contact, eastern dock) | NEW — minor NPC, Maren's network |
| The gradient market | place (Threshold's night market on the gradient line) | world/locations (TBD — to be created) |
| The eastern dock | place (Tech-side dock, river barges) | world/locations (TBD) |
| Maren's building (Calloway & Associates) | place (3-story, gradient-forged stone, trade office front) | world/locations (TBD) |
| The dead-drop stone | object (loose stone, alley, forge wall) | Foreshadowing tracker |
| Route-clock | object (mechanism tracking runner departure/return times) | Maren's network operational detail |
| The coat (unnamed gift) | object (appeared on ladder rung 6 months ago) | Maren/Wren relationship thread |

---

## Validation Result

- **Total checks**: 23
- **Passed**: 23
- **Status**: `PASS`
