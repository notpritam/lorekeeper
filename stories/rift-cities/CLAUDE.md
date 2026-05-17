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
4. **Metadata**: Run `bash scripts/validate-metadata.sh stories/rift-cities` — all files must have valid frontmatter
5. **Mark complete**: Set validation.md status to `PASS`, fill all tracking tables
6. **Merge to story trunk**: `git checkout story/rift-cities && git merge chapter/s{NN}-{slug}`
   - Pre-commit hook runs FULL validation + metadata check on merge to protected branches
   - Merge is BLOCKED if any validation check is `[ ]` or metadata is missing
7. **Rollback**: If a chapter needs rework after merge, revert the merge commit. The chapter branch still exists for reference.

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

## Reader Engagement Rules (from Royal Road research)

### Competence Moments

Every major character must have at least one set-piece scene where they deploy their specific intelligence to solve a problem the reader can appreciate. Smart characters doing smart things is addictive.

| Character | Intelligence Type | Set-Piece Scene | What It Demonstrates |
|-----------|------------------|-----------------|---------------------|
| Wren | Social / perceptive | Ch 8 (navigating Nira through Threshold) + Ch 14 (talking the room down) | Reading people, engineering social outcomes, bridging factions |
| Maren | Strategic / network | Ch 15 (escape from Threshold — burns contacts, builds exit) + a negotiation set-piece in an Outer Rift City | Code-switching, leverage, logistics under pressure |
| Kael | Tactical / spatial | Ch 12 (first encounter with Theron) + Ch 33 (navigating the epicenter) | Combat assessment, terrain reading, using Walker abilities creatively |
| Nira | Intuitive / Substrate | Ch 21 (opening the fragment) + Ch 35 (guiding the reconnection) | Sensing what others can't, translating the incomprehensible |
| Theron | Physical / endurance | Ch 17 (beast fight) + Ch 34 (translating at the epicenter) | Raw power deployed with restraint, sacrifice as competence |

### Humor as Coping Mechanism

Humor is NOT tone-breaking — it's a survival tool. The funniest characters on Royal Road are also the most damaged. When the humor stops, the reader should be terrified.

- **Wren**: Fast, irreverent, self-deprecating. The chatter IS the armor. When the chatter stops (Ch 25), the silence signals collapse. Push his humor HARDER in early chapters so the silence hits harder.
- **Maren**: Dry, cutting, deflective. She uses wit to control conversations. When the wit vanishes (Ch 26, stripped of network), the vulnerability is devastating.
- **Rule**: Humor comes from character voice, NEVER narrative commentary. No winking at the reader. The character is funny because being funny keeps them alive.

### Impostor Tension Map

Characters maintaining false identities or hiding their nature create chapter-by-chapter dread that's almost addictive.

| Character | What They're Performing | For Whom | When It Cracks |
|-----------|------------------------|----------|---------------|
| Wren | "Cheerful useful kid" (hiding terror of abandonment + active betrayal) | Everyone, especially Maren | Ch 10-11 (betrayal exposed), Ch 20 (mask drops with Nira), Ch 25 (identity shatters) |
| Maren | "Cold pragmatist" (hiding that she cares, hiding Walker program complicity) | Everyone | Ch 14-15 (burns contacts to save Wren), Ch 18 (program connection exposed), Ch 31 (admits "no deal, no angle") |
| Theron | "Controlled soldier" (hiding corruption acceleration + enjoyment of killing) | The group | Ch 17 (hands don't change back), Ch 23 ("I liked it"), Ch 29 (Stage 3 visible to all) |
| Kael | "Empty weapon" (hiding that he's starting to feel) | Himself mostly | Ch 19 (the nothing-expression breaks), Ch 22 (decides to go "for the first people who treated him as human"), Ch 30 (the rooftop — he speaks from feeling) |
| Nira | "Hopeful refugee" (hiding transformation + ticking clock on Greyhaven) | The group | Ch 16 (hides expansion rate), Ch 27 (hides her marks), Ch 32 (full truth) |

### Dramatic Irony Between POV Transitions

Every POV switch should make the reader desperate to see when two pieces of information collide.

| Reader Learns (from) | Character Who Doesn't Know | Collision Point |
|---------------------|---------------------------|----------------|
| Wren's dead-drop (Ch 1) | Maren — she doesn't know Wren's feeding Castor (Ch 2) | Ch 10-11 |
| Maren's cargo was Walker program adjacent (Ch 2) | Kael — doesn't know who moved the supplies (Ch 4) | Ch 18 |
| Kael checks his scar (Ch 4) | Wren — doesn't know what his own scar means (Ch 6) | Ch 24 |
| Theron's shadow moves wrong (Ch 5) | Everyone — they don't know how far his corruption has progressed | Ch 17, Ch 29 |
| Nira's elder was CRYING (Ch 3) | Nira — she doesn't know why yet | Ch 32 |

### The Substrate Echo (new world element)

The Substrate occasionally "echoes" — repeating sounds, images, or sensations from the past, like a traumatic flashback the land itself is having. Near the gradient and frontier:
- A vendor hears a phrase in a language no one in Threshold speaks anymore
- A building's shadow falls in the wrong direction for a heartbeat
- The air tastes like ash in a place that never burned

This is the Substrate's pain leaking through. NOT explained — experienced. The group encounters fragments of the Great War as they travel deeper. Not exposition dumps — sensory flashes that the characters can't interpret but the reader can collect across chapters.

Each POV character perceives the echoes differently (reinforcing the thematic truth that the Substrate is one thing experienced differently):
- **Wren**: feels a hum that doesn't match the gradient — like a second heartbeat
- **Nira**: tastes emotions that aren't hers — grief, loneliness, reaching
- **Kael**: sees a void, a negative space, like something was just there and left
- **Theron**: hears words — fragments of the Evolved language — his corruption resonates
- **Maren**: notices the economic traces — abandoned trade routes, prices that don't make sense, infrastructure built for people who aren't there anymore

The reader who notices these are all the same phenomenon across different POV chapters gets the "click" before any character does.

### Evolved Encounter (new plot element)

Before the finale, the group should encounter a partially-surfaced Evolved who is trying to communicate but can't. This makes the expansion feel tragic BEFORE the full reveal in Ch 32-35.

- Possibly during the journey (Ch 16-20 range)
- The Evolved repeats a gesture, a word, something recognizably human buried under alien behavior
- Nira senses it. Theron hears it. The others see a monster.
- Plants the seed that the expansion is not pure hostility — there are people in there, drowning.

### Reader-Solvable Puzzle Thread

An attentive reader should be able to figure out the following BEFORE the characters:
1. **Wren and Kael share a program origin** — the scars match (planted Ch 1, mirrored Ch 4, the reader can connect them by Ch 6)
2. **Maren cares about Wren** — the coat, the unlocked hatch, the contacts burned (reader can decode "investment" = love by Ch 7)
3. **The expansion is not an attack** — if the reader collects the Substrate echoes across POVs, the pattern of reaching/loneliness is visible by Ch 16-17, before Nira's Ch 21 reveal
4. **Theron is hiding his progression** — his recovery times, his enjoyment, the shadow moving wrong — the reader should see Stage 3 coming before Ch 29

## Structural Inspirations

| Source | What to steal |
|--------|---------------|
| Mushoku Tensei | Seed everything early. 50-chapter payoffs. Moral greyness that doesn't resolve cleanly. |
| Sherlock Holmes | Clues in plain sight. The reader CAN solve it. Make deduction satisfying. |
| Glass Onion | Layered misdirection. Social dynamics > surface plot. "Obvious" answers are traps. |
| Dark Tower | Mythic weight. Group dynamics under existential pressure. The journey changes you. |
| Fringe | Parallel systems reflecting each other. Science as horror. Institutional complicity. |
| Mother of Learning (RR) | Internal consistency above all. Feels pre-planned. Protagonist starts unlikable and grows authentically. Nested mystery where each layer reveals a new scope. |
| The Perfect Run (RR) | Comedy masking genuine pain. Humor as coping mechanism — when it stops, worry. Moral complexity through perspective (enemy in one context = friend in another). |
| Pale Lights (RR) | Dual-POV showing same events from opposite positions. Dense worldbuilding delivered digestibly. Every character has massive flaws that don't feel contrived. |
| Wander West, In Shadow (RR) | Literary prose quality. "Not really about what it seems to be about." Grounded magic. The surface quest hides the real story about what survivors owe each other. |
| Game at Carousel (RR) | Episodic challenges within overarching meta-mystery. Internal rules consistency is EVERYTHING. Each arc reveals a piece of the larger puzzle. |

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

## Visual Bible — Manga Conversion System

Every chapter is designed to be convertible to colored manga panels. The system lives in `visual-bible/` and per-scene `visuals.md` files.

### Architecture

```
visual-bible/
├── style-guide.md              # Art style, color theory, rendering rules
├── locations/threshold.md      # Location prompt blocks (reusable per location)
├── prompt-templates/           # Templates for storyboard creation
└── reference-images/           # Generated character sheets (anchor images)

characters/{name}/appearance.md  # Per-character: visual details + AI prompt block + color palette
scenes/s{NN}-{slug}/visuals.md  # Per-chapter: panel-by-panel storyboard with full prompts
```

### Per-Scene Storyboard (`visuals.md`)

Created alongside or after the prose draft. Breaks the chapter into manga panels:
- Each panel gets: shot type, characters present, expression, background, lighting, key detail, narrative moment, and a **full generation prompt**
- Prompts are assembled from character identity blocks + location blocks + scene-specific details
- Character identity blocks are NEVER rephrased — same wording in every panel
- Lighting progresses continuously through the chapter
- 18-25 pages per chapter, ~3-5 panels per page

### Consistency Rules

1. Character appearance files contain a **prompt block** — sacred text, never paraphrased
2. Location files contain **identity blocks** — reused verbatim for that location
3. `style-guide.md` defines the **style block** — goes at the start of every prompt
4. Colors defined as hex values — consistent across all generations
5. **Anti-drift notes** in each character file specify what AI commonly gets wrong

### Workflow Addition

After `/write-scene` and `/update-state`, create `visuals.md`:
1. Read the draft and identify key beats (15-25 per chapter)
2. Map beats to panel types (close-up, wide, detail, etc.)
3. Write full prompts for each panel using character/location blocks
4. Note lighting progression and emotional arc visually
