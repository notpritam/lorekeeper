Fill in template character files for a specific character.

`$ARGUMENTS` is the character name (e.g., "sasuke", "itachi"). If not provided, read STATUS.md and fill the character most needed for the next scene.

## Step 1 — Assess What's Missing

Read ALL files in `stories/{story}/characters/{name}/`:
- `profile.md` — should already be filled
- `psychology.md` — should already be filled
- `appearance.md` — check if still template
- `arc.md` — check if still template
- `relationships.md` — check if still template
- `state/` — list existing state files

Report which files need filling.

## Step 2 — Load Context

Before writing anything, read:
- `stories/{story}/story.md` — tone, setting, genre
- `stories/{story}/direction.md` — the full beat sheet (to understand arc progression)
- The character's `profile.md` and `psychology.md` (already written — these are the source of truth)
- `stories/{story}/world/rules.md` — physical/power constraints
- Other characters' `profile.md` files — for relationship context
- Any existing scene drafts where this character appears

## Step 3 — Appearance (`appearance.md`)

Fill in:
- **Locked features** (do not change without plot reason): height, build, coloring, distinguishing marks
- **Variable features** (change with scenes): clothing, grooming, expression defaults
- **Character tells**: Physical habits that reveal inner state (e.g., Itachi's pause at doors)
- **How others see them**: First impression vs close observation

Ground in canon where applicable. Invent only what's needed for the story.

## Step 4 — Arc (`arc.md`)

Map the character's arc across the beat sheet:
- **Arc type**: Positive change / negative change / flat / corruption
- **Starting state**: Who they are at scene 1
- **Wound activation**: Which scene forces them to confront their wound
- **Midpoint shift**: What changes at the story midpoint
- **Dark night**: Their lowest point
- **Resolution**: Who they become (or fail to become)
- **Key scenes**: List the specific scenes (by number from direction.md) where major arc shifts happen

This must align with `direction.md` chapter outline and `psychology.md` wound/lie/need.

## Step 5 — Relationships (`relationships.md`)

For each significant relationship:
- **With {character}**: Current dynamic, power balance, what each wants from the other
- **Tension point**: What could break this relationship
- **Evolution**: How this relationship changes across the story (reference specific scenes)
- **Subtext**: What goes unsaid between them

Include at minimum: relationships with every other POV character, plus any character critical to their arc.

## Step 6 — Report

Print what was created/updated:
```
CHARACTER EXPANDED: {name}

Files written:
- appearance.md: {done/skipped}
- arc.md: {done/skipped}
- relationships.md: {done/skipped}

Key decisions made:
- {list any creative choices that affect other characters or the plot}

Update STATUS.md character coverage table.
```

Update the character coverage table in STATUS.md.
