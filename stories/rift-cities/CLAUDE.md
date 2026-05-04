# The Rift Cities — Story Design Rules

## Git Workflow — Chapter Branching

Every chapter is written on its own branch. This allows rollback, isolation, and review before merge.

### Branch Naming

```
story/rift-cities              ← story trunk (protected)
  └── chapter/s01-threshold-night   ← chapter branch (work here)
  └── chapter/s02-the-broker        ← chapter branch
  └── chapter/s03-leaving-greyhaven ← chapter branch
```

### Workflow

1. **Start a chapter**: `git checkout -b chapter/s{NN}-{slug}` from `story/rift-cities`
2. **Write freely**: Commit WIP drafts as often as needed. Pre-commit hook allows free commits on chapter branches.
3. **Validate**: Run `bash scripts/validate-chapter.sh stories/rift-cities/scenes/s{NN}-{slug}/validation.md` — must PASS
4. **Mark complete**: Set validation.md status to `PASS`, fill all tracking tables
5. **Merge to story trunk**: `git checkout story/rift-cities && git merge chapter/s{NN}-{slug}`
   - Pre-commit hook runs FULL validation on merge commits to protected branches
   - Merge is BLOCKED if any validation check is `[ ]`
6. **Rollback**: If a chapter needs rework after merge, revert the merge commit. The chapter branch still exists for reference.

### Protected Branches

| Branch | Rule |
|--------|------|
| `main` | Full validation required. Only merge from `story/rift-cities` when milestones are complete (full act, etc.) |
| `story/rift-cities` | Full validation required. Chapters merge here after passing all checks. |
| `chapter/*` | Free commits. WIP allowed. Validation warns but doesn't block. |

### When to Create the Story Trunk

Before writing the first chapter, create: `git checkout -b story/rift-cities` from `main`. All ideation/planning work stays on `main`. Story content goes through the branching workflow.

## Chapter Validation System

Every chapter scene folder contains a `validation.md` file with 20 checks across 5 categories:

| Category | Checks | What it ensures |
|----------|--------|----------------|
| **Structure** | 6 | POV discipline, goal/conflict/outcome, word count, tension match |
| **Puzzle Architecture** | 6 | Hook defined, seeds planted, threads advanced, double meanings, misdirection |
| **Connection** | 4 | Links backward/forward, character web, no orphan details |
| **World Consistency** | 3 | Rules respected, timeline consistent, character psychology matches |
| **Craft** | 4 | No clean resolution, sensory anchor, show-not-tell, no exposition dumps |

### Validation States

- `INCOMPLETE` — Checks still failing. Cannot merge.
- `PASS` — All 20 checks marked. Ready to merge.
- `OVERRIDE` — One or more checks skipped with documented reason. Allowed to merge.

### Running Validation

```bash
# Validate a specific chapter
bash scripts/validate-chapter.sh stories/rift-cities/scenes/s01-threshold-night/validation.md

# Validation runs automatically on commits to protected branches
```

## Narrative Philosophy

This is a **puzzle-box narrative** for mature audiences. Every structural decision must serve the principle: **nothing is coincidence, everything was set up.**

### Core Design Mandates

1. **Every scene plants seeds for reveals 10+ chapters later.** No throwaway moments. If a detail exists, it connects to something. The reader should want to re-read after finishing.

2. **Layered misdirection.** The "obvious" interpretation of any event should be wrong — or at least incomplete. Truth arrives in stages, and each stage recontextualizes what came before.

3. **Character secrets are load-bearing walls.** Each character's hidden truth connects to at least two other characters. Revealing one secret triggers a cascade. Map the cascade before writing.

4. **Dark, unflinching, earned.** Don't shy from consequence. Characters suffer meaningfully. Deaths matter. Betrayals cut deep. But every dark moment must *earn* something — an insight, a shift, a truth exposed. Grimdark for shock is cheap.

5. **Trust the reader.** No hand-holding. No exposition dumps. Clues hide in plain sight. The reader who pays attention can solve it before the characters do (Sherlock Holmes principle).

6. **Long-game foreshadowing (Mushoku Tensei principle).** Plant in Act 1, pay off in Act 3. Seemingly minor character interactions become pivotal. Early throwaway lines become prophecies. Build compounding interest on every detail.

7. **Social dynamics as the real mystery (Glass Onion principle).** The surface plot (stop the expansion, survive the journey) is not the real story. The real story is: what these people are hiding from each other, and what happens when the masks come off.

### Interrelation Requirements

Before writing any scene, answer:
- What does this scene secretly set up that won't pay off for 5+ chapters?
- What earlier moment does this recontextualize?
- What is the reader meant to believe at this point? What is actually true?
- Which character's secret is being indirectly pressured?
- What is the second meaning of at least one line of dialogue?

### Tone

- Mature. Complex. Morally grey.
- Characters contradict themselves. They lie — to others and to themselves.
- No clean villains. No clean heroes. Only people making choices under pressure.
- Humor exists but comes from character voice, not narrative commentary.
- Warmth is rare and therefore devastating when it appears.

### What This Story Is NOT

- Not YA. Not sanitized. Not redemptive in a simple way.
- Not action-driven. Action serves revelation, never the reverse.
- Not a mystery with one answer. It's a mystery with layers — solving one question opens three more, until the final layer reveals the thematic truth.

## Structural Inspirations

| Source | What to steal |
|--------|---------------|
| Mushoku Tensei | Seed everything early. 50-chapter payoffs. Moral greyness that doesn't resolve cleanly. |
| Sherlock Holmes | Clues in plain sight. The reader CAN solve it. Make deduction satisfying. |
| Glass Onion | Layered misdirection. Social dynamics > surface plot. "Obvious" answers are traps. |
| Dark Tower | Mythic weight. Group dynamics under existential pressure. The journey changes you. |
| Fringe | Parallel systems reflecting each other. Science as horror. Institutional complicity. |

## Chapter Ending Law

**No chapter ends on resolution.** Every chapter ends one beat INTO the next problem.

### Hook Rules

1. Every chapter has a defined hook type (see direction.md taxonomy)
2. Never use the same hook type two chapters in a row
3. Every hook operates on TWO levels: surface (pulls reader forward) and hidden (serves the puzzle)
4. The reader's assumption about what the hook means should be WRONG or INCOMPLETE
5. 80%+ of hooks should be revelation or question type (puzzle-box primary tools)
6. End on the character's REACTION, not the event — consequence beats action
7. When in doubt: cut one beat early. Leave the resolution for the NEXT chapter's opening.

### The Flynn Rule

Every chapter ending should make the reader trust their understanding of the story slightly LESS. If the reader feels certain after a chapter end, the hook failed.

## POV Discipline

Each POV character's chapters must:
- Restrict information to what that character knows/perceives
- Color the narrative with their psychological biases (from psychology.md)
- Plant one clue visible only to an attentive reader
- Advance at least one hidden thread the character isn't aware of
