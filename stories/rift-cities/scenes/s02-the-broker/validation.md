---
about: "Validation checklist for s02-the-broker — all checks must pass before merge."
last_updated: "2026-05-05"
updated_at: "s02"
change: "All 23 checks passing — PASS"
---

# Chapter Validation — Scene 2

> This file MUST have all checks marked `[x]` before the chapter branch can be merged.
> The pre-commit hook parses this file and rejects commits to `main` or `story/rift-cities` if any check is `[ ]`.

## Structure Checks

- [x] **POV_SINGLE**: Scene is written from exactly one POV character (or explicitly marked `multi` in scene.md)
- [x] **POV_KNOWLEDGE**: POV character never references information they don't have (cross-check knowledge-matrix.md)
- [x] **POV_BIAS**: Narrative voice is colored by this character's psychology (per psychology.md — their wound, lie, and coping patterns are visible)
- [x] **GOAL_CONFLICT_OUTCOME**: Scene has a clear goal → conflict → outcome (no clean wins — must be yes-but or no-and)
- [x] **WORD_COUNT**: Chapter is 3,000–4,500 words (target 3,500) — actual: ~3,100
- [x] **TENSION_MATCH**: Tension level matches (±1) the pacing plan in direction.md — target: 3, actual: 3

## Puzzle Architecture Checks

- [x] **HOOK_DEFINED**: Chapter hook section is filled in scene.md (type + hook + hidden function + reader assumption)
- [x] **HOOK_TYPE_VARIED**: Hook type differs from previous chapter's hook type — s01 was Question, s02 is Hitchcock Bomb
- [x] **SEED_PLANTED**: At least one foreshadowing seed planted (logged in foreshadowing section below)
- [x] **THREAD_ADVANCED**: At least one hidden thread advanced that the POV character is unaware of
- [x] **DOUBLE_MEANING**: At least one line of dialogue carries a second meaning (logged below)
- [x] **WRONG_ASSUMPTION**: Reader is left with a belief about this chapter that is incomplete or wrong (defined in hook section)

## Connection Checks

- [x] **LINKS_BACKWARD**: Scene references or builds on at least one element from a previous chapter — Route timing discrepancy from s01 now seen from Maren's POV; one-drink ritual heard in s01 now shown from inside; route-clock Wren feared is now demonstrated
- [x] **LINKS_FORWARD**: Scene sets up at least one element that pays off 5+ chapters later — Cargo manifest pays off Ch 18; route data accumulation pays off Ch 10-11; Aldric backstory pays off Ch 26-28
- [x] **CHARACTER_WEB**: At least one interaction in this chapter has a hidden connection the characters don't know about yet — The cargo manifest connects Maren to the Walker program that scarred both Kael and Wren
- [x] **NO_ORPHAN_DETAILS**: Every named detail (objects, places, people) either connects to existing world/character files OR is tagged as a new element to be tracked

## World Consistency Checks

- [x] **RULES_RESPECTED**: No violations of world/rules.md (Substrate physics, region rules, corruption mechanics)
- [x] **TIMELINE_CONSISTENT**: Events fit the timeline (no paradoxes, travel times plausible) — same night as s01, midnight bell heard from office matches Wren hearing it in the streets
- [x] **CHARACTER_CONSISTENT**: Behavior matches psychology.md patterns (or deviation is explicitly motivated and noted) — Maren's transactional framing, deflection of care, meticulous record-keeping, and "don't ask questions" philosophy all match

## Craft Checks

- [x] **NO_CLEAN_RESOLUTION**: Chapter does NOT end on a resolved state — cuts one beat into the next problem — Ends with the manifest in the dark and Maren's unfinished thought about Wren
- [x] **SENSORY_ANCHOR**: Scene has a dominant sensory detail grounding it (not just visual) — scratch of pen, clink of glass, taste of amber, lamplight on paper
- [x] **SHOW_NOT_TELL**: Emotional states are demonstrated through behavior/dialogue, not narrated directly (exceptions: POV internal monologue, used sparingly) — Maren's care for Wren shown through the unlocked hatch, the "good investment" framing, the refusal to name what she feels
- [x] **NO_EXPOSITION_DUMP**: World/backstory information is delivered through action, dialogue, or character thought — never as narrator explanation — Aldric introduced through habit and object (the lamp); the operation revealed through her review of it; the frontier expansion through trade data she's tracking

## Reader Engagement Checks

- [x] **COMPETENCE_MOMENT**: At least one character deploys their specific intelligence to solve a problem — Maren reads the route-clock discrepancy, identifies it as anomalous based on Wren's specific capabilities, and makes a deliberate strategic choice (patience over interrogation). She also reads the frontier economic traces to detect expansion before anyone else.
- [x] **HUMOR_OR_WARMTH**: At least one moment of character-voice humor — "People lied about time the way they lied about everything else: casually, optimistically, without thinking they'd be caught." Rhen's hire based on having seen "exactly how curiosity about one's employer's business ended." The Wednesday battering-ram line.
- [x] **IMPOSTOR_TENSION**: At least one character is performing / hiding their true nature — Maren performing "cold pragmatist" while the cracks show: she reframes love as "investment," care as "operational efficiency," and three years of leaving a hatch unlocked as asset management.

## Tracking (fill before marking checks above)

### Seeds Planted This Chapter

| Seed | Target Payoff (chapter/event) | Disguised as |
|------|-------------------------------|--------------|
| Cargo manifest with unidentifiable items (C2-grade neural interfaces, pediatric containment, sensory isolation) | Ch 18 — revealed as Walker program supplies | Maren filing routine paperwork; the reader can't decode the items either (first read) |
| Maren's "no children" moral line (implied through discomfort at "pediatric") | Ch 18 — when she learns what the program does to children | Character depth, establishing she has limits |
| Aldric's lamp — his thumb wore the brass smooth | Ch 26-28 — Aldric's death connected to Nira's people | A sentimental object; reads as grief characterization |
| Route-clock data notation system (43/36 in margins) | Ch 10-11 — accumulated data reveals the pattern | Operational detail; reads as world-building |
| "Standard frontier equipment" — the label she writes | Ch 18 — this exact phrase used against her | Administrative shorthand; reads as mundane |
| Three frontier settlements gone silent; economic traces of expansion | Ch 8-9 — expansion surge reaches Threshold | Maren's professional awareness; reads as background worldbuilding |

### Threads Advanced

| Thread | From state → To state | Character awareness |
|--------|----------------------|-------------------|
| T001 (Wren's betrayal) | Evidence available → evidence seen and IGNORED | Maren: sees data, doesn't connect to betrayal. Reader: knows what the 7 minutes were (from s01). Dramatic irony. |
| T002 (Maren's blindspot) | Established → DEMONSTRATED. This is the keystone. | Maren: believes she's being strategic. Reader: sees the fatal flaw in action. |
| T005 (Walker program's reach) | Planned → first tangible trace in narrative | Maren: unaware. Reader: can't decode yet either — but will on re-read. |
| T007 (Maren-Wren unnamed bond) | Seen from outside (s01) → seen from inside (s02) | Maren: performing denial. Reader: can now see both sides of the relationship. |

### Double-Meaning Lines

| Line (quote) | Surface meaning | Hidden meaning |
|--------------|-----------------|----------------|
| "She didn't ask questions about the cargo because questions cost more than silence." | Business model — plausible deniability | Her entire philosophy (about cargo, about Wren, about anything demanding action) will cost everything |
| "A good investment." | Wren is a profitable asset | She loves him. "Investment" is the only word her Lie allows. |
| "Standard frontier equipment." | Mundane label for unfamiliar items | Walker program supplies. This phrase will haunt her. |

### New Elements Introduced

| Element | Type (person/place/object/concept) | Tracked in (file) |
|---------|--------------------------------------|-------------------|
| Rhen | person (clerk, night-shift, Compact-trained) | NEW — minor NPC, Maren's operation |
| The route-clock | object (Tech-side mechanism, wall-mounted, dial-based) | First mentioned s01 by Wren; now shown in detail |
| Aldric's lamp | object (brass, worn smooth, kept from dead mentor) | NEW — Maren's personal object, connection to backstory |
| The amber (Maren's drink) | object (Rift City spirit, not-quite-whiskey, specific glass) | First heard s01; now established in detail |
| Voss & Hale Associates | entity (shell company, "Industrial Supply," frontier cargo) | NEW — Walker program front, will recur |
| Cargo manifest (second page) | object (6 items, coded nomenclature, "pediatric standard") | NEW — key foreshadowing object, filed in second drawer |
| Three silent frontier settlements | concept (expansion evidence, economic traces) | NEW — Maren's Substrate Echo perception |

### Substrate Echoes (if present)

| Character | What they perceive | What it actually is |
|-----------|-------------------|-------------------|
| Maren | Economic traces — frontier settlements going silent, trade routes dying, prices that don't follow supply logic. The amber tasting like ash briefly. | The expansion is accelerating. The Substrate's wound is visible in the economics before it's visible on the ground. Maren reads the data but can't interpret the cause. |

---

## Validation Result

- **Total checks**: 23
- **Passed**: 23
- **Status**: `PASS`
