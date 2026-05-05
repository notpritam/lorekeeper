---
about: "Consistency issue log — problems found and resolved during audits."
last_updated: "2026-05-05"
updated_at: "s01"
change: "s01 consistency check — no issues found"
---

# Consistency Log

<!-- AI-flagged and manually-flagged inconsistencies. -->
<!-- Review and resolve each one before publishing. -->

## Open Issues

| # | Type | Scene | Description | Severity | Resolution |
|---|------|-------|-------------|----------|-----------|
| 1 | timeline | backstory | `timeline/master.md` event #1 lists Nine-Tails attack as "~17 years ago" but Naruto is 12 and was born the night of the attack — should be "~12 years ago". Time-span table in same file implicitly confirms this. | critical | |
| 2 | continuity | s01 | `scene.md` Key Moments #3 says Itachi uses "Sharingan eye contact" at checkpoint; draft explicitly says Sharingan was NOT active ("His Sharingan was not active — he didn't need it"). Update scene.md to match draft. | major | |
| 3 | continuity | s01 | `state/s01.md` notes Itachi "pokes Sasuke's forehead in passing" but draft says "He didn't reach for the door. He hadn't reached for it in years." — contradictory. Decide which version is canon and update the other. | major | |
| 4 | knowledge | s01 | `knowledge-matrix.md` lists Itachi as "suspects (s01)" re: Nine-Tails extraction plan, but s01 draft contains no beat that seeds this suspicion. Either plant a hint in the draft (Naka River reflection) or move the matrix entry to a later scene. | major | |
| 5 | continuity | s01 | Information flow log is blank after s01. Should record: Itachi learns in s01 that a border intruder was captured who referenced "the night of the transition." | minor | |
| 6 | arc | s01 | POV rule says Itachi's feelings are never stated directly. Two draft lines edge past this: "Itachi knew it was penance" and "Itachi understood…that he was no different." Borderline — flag for revision pass. | minor | |
| 7 | timeline | s02 | Draft originally said "the political transition of twelve years ago" — the coup was ~8 years ago (twelve years is the Nine-Tails attack). Fixed to "eight years ago." | major | fixed in draft |

## Issue Types

- **knowledge**: character knows something they shouldn't yet
- **timeline**: events don't fit the chronology
- **appearance**: physical description contradicts earlier
- **relationship**: characters interact inconsistently with established dynamic
- **world-rule**: scene violates established world rules
- **continuity**: prop/object/location details don't match
- **arc**: character behaves contrary to their established arc trajectory
- **thread**: plot thread referenced that was already resolved or not yet opened

## Resolved Issues

| # | Type | Scene | Description | How Resolved | Resolved In |
|---|------|-------|-------------|-------------|-------------|
| 5 | continuity | s01 | Information flow log was blank after s01 | Added s01 messenger info + s02 info flows to knowledge-matrix.md | update-state s02 |
| 7 | timeline | s02 | Draft said "twelve years ago" for the transition (should be eight) | Fixed in draft.md | update-state s02 |
