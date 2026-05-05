#!/bin/bash
# migrate-add-metadata.sh
# One-time migration: adds YAML frontmatter metadata to all story markdown files.
# Safe to run multiple times — skips files that already have frontmatter.
#
# Usage: bash scripts/migrate-add-metadata.sh

set -uo pipefail

TODAY="2026-05-05"
ADDED=0
SKIPPED=0
ALREADY=0

should_skip() {
    local base
    base=$(basename "$1")
    [[ "$base" == "CLAUDE.md" ]] && return 0
    [[ "$base" == "MEMORY.md" ]] && return 0
    [[ "$base" == "README.md" ]] && return 0
    [[ "$base" == "IDEATION.md" ]] && return 0
    [[ "$base" == "AGENTS.md" ]] && return 0
    return 1
}

has_frontmatter() {
    local first_line
    first_line=$(head -1 "$1" 2>/dev/null || echo "")
    [ "$first_line" = "---" ]
}

# Generate about text based on file path
get_about() {
    local file="$1"
    local rel="$file"

    # Character files: stories/{story}/characters/{name}/{type}.md
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/profile\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Character profile for ${name} — identity, voice, mannerisms, and narrative role."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/psychology\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Psychological profile for ${name} — wound, lie, want, need, coping patterns, and secrets."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/appearance\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Physical appearance for ${name} — visual details, identifying features, and presentation."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/arc\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Character arc for ${name} — beat-by-beat progression from wound through resolution."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/relationships\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Relationship dynamics for ${name} — connections to other characters and evolution across scenes."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/state/s[0-9]+\.md$'; then
        local name scene_id
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        scene_id=$(echo "$rel" | sed 's|.*/state/\(s[0-9]*\)\.md|\1|')
        echo "State snapshot for ${name} after ${scene_id} — situation, knowledge, relationships, internal state."
        return
    fi
    if echo "$rel" | grep -qE 'characters/[^_][^/]*/state/_template\.md$'; then
        local name
        name=$(echo "$rel" | sed 's|.*/characters/\([^/]*\)/.*|\1|')
        echo "Template for ${name}'s per-scene state snapshots."
        return
    fi

    # Character templates
    if echo "$rel" | grep -qE 'characters/_template/profile\.md$'; then
        echo "Template for character profiles. Copy when creating a new character."
        return
    fi
    if echo "$rel" | grep -qE 'characters/_template/psychology\.md$'; then
        echo "Template for character psychology files. Copy when creating a new character."
        return
    fi
    if echo "$rel" | grep -qE 'characters/_template/appearance\.md$'; then
        echo "Template for character appearance files. Copy when creating a new character."
        return
    fi
    if echo "$rel" | grep -qE 'characters/_template/arc\.md$'; then
        echo "Template for character arc files. Copy when creating a new character."
        return
    fi
    if echo "$rel" | grep -qE 'characters/_template/relationships\.md$'; then
        echo "Template for character relationship files. Copy when creating a new character."
        return
    fi
    if echo "$rel" | grep -qE 'characters/_template/state/_template\.md$'; then
        echo "Template for per-scene character state snapshots."
        return
    fi

    # Scene files: stories/{story}/scenes/s{NN}-{slug}/{type}.md
    if echo "$rel" | grep -qE 'scenes/s[0-9]+-[^/]*/draft\.md$'; then
        local scene_name
        scene_name=$(echo "$rel" | sed 's|.*/scenes/\([^/]*\)/.*|\1|')
        echo "Prose draft for ${scene_name}."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/s[0-9]+-[^/]*/scene\.md$'; then
        local scene_name
        scene_name=$(echo "$rel" | sed 's|.*/scenes/\([^/]*\)/.*|\1|')
        echo "Scene brief for ${scene_name} — goal, conflict, outcome, hook architecture."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/s[0-9]+-[^/]*/validation\.md$'; then
        local scene_name
        scene_name=$(echo "$rel" | sed 's|.*/scenes/\([^/]*\)/.*|\1|')
        echo "Validation checklist for ${scene_name} — all checks must pass before merge."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/s[0-9]+-[^/]*/characters\.md$'; then
        local scene_name
        scene_name=$(echo "$rel" | sed 's|.*/scenes/\([^/]*\)/.*|\1|')
        echo "Characters present in ${scene_name} — knowledge state, emotions, what they learn."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/s[0-9]+-[^/]*/references\.md$'; then
        local scene_name
        scene_name=$(echo "$rel" | sed 's|.*/scenes/\([^/]*\)/.*|\1|')
        echo "Foreshadowing, threads, and references for ${scene_name}."
        return
    fi

    # Scene templates
    if echo "$rel" | grep -qE 'scenes/_template/draft\.md$'; then
        echo "Template for scene prose drafts."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/_template/scene\.md$'; then
        echo "Template for scene briefs — goal, conflict, outcome, hook architecture."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/_template/validation\.md$'; then
        echo "Template for scene validation checklists."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/_template/characters\.md$'; then
        echo "Template for scene character tracking."
        return
    fi
    if echo "$rel" | grep -qE 'scenes/_template/references\.md$'; then
        echo "Template for scene foreshadowing and thread references."
        return
    fi

    # Story root files
    if echo "$rel" | grep -qE '/STATUS\.md$'; then
        local story
        story=$(echo "$rel" | sed 's|.*/stories/\([^/]*\)/.*|\1|' 2>/dev/null || echo "story")
        echo "Living progress tracker for ${story} — scenes written, current state, next steps, coverage gaps."
        return
    fi
    if echo "$rel" | grep -qE '/story\.md$'; then
        local story
        story=$(echo "$rel" | sed 's|.*/stories/\([^/]*\)/.*|\1|' 2>/dev/null || echo "story")
        echo "Story bible for ${story} — premise, theme, tone, POV rules, voice guidelines."
        return
    fi
    if echo "$rel" | grep -qE '/direction\.md$'; then
        local story
        story=$(echo "$rel" | sed 's|.*/stories/\([^/]*\)/.*|\1|' 2>/dev/null || echo "story")
        echo "Beat sheet and pacing plan for ${story} — chapter structure, hook map, tension arcs."
        return
    fi
    if echo "$rel" | grep -qE '/references\.md$'; then
        echo "Reference works and structural inspirations."
        return
    fi

    # World files
    if echo "$rel" | grep -qE 'world/rules\.md$'; then
        echo "Hard world rules — Substrate physics, corruption mechanics, geography, magic/tech systems."
        return
    fi
    if echo "$rel" | grep -qE 'world/cultures\.md$'; then
        echo "Cultural details for regions and peoples."
        return
    fi
    if echo "$rel" | grep -qE 'world/factions/overview\.md$'; then
        echo "Faction overview — nations, governments, military structure, cross-region organizations."
        return
    fi
    if echo "$rel" | grep -qE 'world/factions/_template\.md$'; then
        echo "Template for new faction entries."
        return
    fi
    if echo "$rel" | grep -qE 'world/locations/_template\.md$'; then
        echo "Template for new location entries."
        return
    fi

    # Consistency files
    if echo "$rel" | grep -qE 'consistency/knowledge-matrix\.md$'; then
        echo "Who knows what — tracks character knowledge state across all scenes for POV discipline."
        return
    fi
    if echo "$rel" | grep -qE 'consistency/promises\.md$'; then
        echo "Foreshadowing tracker — every planted seed, target payoff, current status."
        return
    fi
    if echo "$rel" | grep -qE 'consistency/threads\.md$'; then
        echo "Thread tracker — ongoing narrative threads, states, target resolutions, intersections."
        return
    fi
    if echo "$rel" | grep -qE 'consistency/log\.md$'; then
        echo "Consistency issue log — problems found and resolved during audits."
        return
    fi

    # Timeline files
    if echo "$rel" | grep -qE 'timeline/master\.md$'; then
        echo "Master timeline — all events in chronological order, pre-story through current scene."
        return
    fi
    if echo "$rel" | grep -qE 'timeline/parallel-timeline\.md$'; then
        echo "Parallel timeline — tracks simultaneous events across POV characters within the same time window."
        return
    fi
    if echo "$rel" | grep -qE 'timeline/arcs/_template\.md$'; then
        echo "Template for character or story arc timeline tracking."
        return
    fi

    # Feedback
    if echo "$rel" | grep -qE 'feedback/notes\.md$'; then
        echo "User notes and creative feedback — influences writing decisions."
        return
    fi

    # Generic fallback
    echo "Story file — $(basename "$rel" .md)."
}

# Determine updated_at and change based on file type
get_scene_ref() {
    local file="$1"

    # Template files
    if echo "$file" | grep -qE '_template'; then
        echo "template"
        return
    fi

    # Files under templates/story/
    if echo "$file" | grep -qE '^templates/'; then
        echo "template"
        return
    fi

    # Scene-specific files
    if echo "$file" | grep -qE 'scenes/s[0-9]'; then
        local scene_id
        scene_id=$(echo "$file" | sed 's|.*scenes/\(s[0-9]*\).*|\1|')
        echo "$scene_id"
        return
    fi

    # State files
    if echo "$file" | grep -qE 'state/s[0-9]'; then
        local scene_id
        scene_id=$(echo "$file" | sed 's|.*state/\(s[0-9]*\).*|\1|')
        echo "$scene_id"
        return
    fi

    # Story-level files that were updated in s01
    echo "s01"
}

get_change() {
    local file="$1"
    local scene_ref="$2"

    if [ "$scene_ref" = "template" ]; then
        echo "Template created with reader engagement and puzzle-box architecture sections"
        return
    fi

    # Scene files
    if echo "$file" | grep -qE 'scenes/s01.*/draft\.md$'; then
        echo "Chapter 1 written — Wren POV, Threshold Night, ~3650 words"
        return
    fi
    if echo "$file" | grep -qE 'scenes/s01'; then
        echo "Chapter 1 scene files created and validated"
        return
    fi

    # Character state files
    if echo "$file" | grep -qE 'state/s01\.md$'; then
        echo "Post-s01 state created — baseline established"
        return
    fi

    # Character profile files (existed before s01)
    if echo "$file" | grep -qE 'characters/[^_][^/]*/(profile|psychology|appearance|arc|relationships)\.md$'; then
        echo "Character fully profiled during pre-writing phase"
        return
    fi

    # Consistency files
    if echo "$file" | grep -qE 'consistency/knowledge-matrix\.md$'; then
        echo "Initialized with 11 secrets, 5 consistency rules after s01"
        return
    fi
    if echo "$file" | grep -qE 'consistency/promises\.md$'; then
        echo "11 promises planted (P001-P011) after s01"
        return
    fi
    if echo "$file" | grep -qE 'consistency/threads\.md$'; then
        echo "8 threads opened (T001-T008) after s01"
        return
    fi
    if echo "$file" | grep -qE 'consistency/log\.md$'; then
        echo "s01 consistency check — no issues found"
        return
    fi

    # Timeline
    if echo "$file" | grep -qE 'timeline/master\.md$'; then
        echo "Story event #18 added — Wren's delivery run"
        return
    fi
    if echo "$file" | grep -qE 'timeline/parallel-timeline\.md$'; then
        echo "Initial template — not yet populated"
        return
    fi

    # World files
    if echo "$file" | grep -qE 'world/rules\.md$'; then
        echo "Substrate Echoes mechanic added after s01"
        return
    fi
    if echo "$file" | grep -qE 'world/cultures\.md$'; then
        echo "Initial template — not yet populated"
        return
    fi
    if echo "$file" | grep -qE 'world/factions/overview\.md$'; then
        echo "All factions defined during pre-writing phase"
        return
    fi

    # Story root files
    if echo "$file" | grep -qE 'STATUS\.md$'; then
        echo "Chapter 1 complete — 1/38 scenes, 3650 words"
        return
    fi
    if echo "$file" | grep -qE '/story\.md$'; then
        echo "Story bible complete — POV rules, voice guidelines defined"
        return
    fi
    if echo "$file" | grep -qE '/direction\.md$'; then
        echo "38-chapter beat sheet with hook map and foreshadowing architecture"
        return
    fi
    if echo "$file" | grep -qE '/references\.md$'; then
        echo "30+ reference works catalogued"
        return
    fi

    # Feedback
    if echo "$file" | grep -qE 'feedback/notes\.md$'; then
        echo "Initial file"
        return
    fi

    echo "Metadata added"
}

add_frontmatter() {
    local file="$1"

    if should_skip "$file"; then
        SKIPPED=$((SKIPPED + 1))
        return
    fi

    if has_frontmatter "$file"; then
        ALREADY=$((ALREADY + 1))
        return
    fi

    local about scene_ref change
    about=$(get_about "$file")
    scene_ref=$(get_scene_ref "$file")
    change=$(get_change "$file" "$scene_ref")

    # Create frontmatter block
    local fm
    fm="---
about: \"${about}\"
last_updated: \"${TODAY}\"
updated_at: \"${scene_ref}\"
change: \"${change}\"
---
"

    # Prepend to file
    local tmp="${file}.tmp"
    printf '%s\n' "$fm" | cat - "$file" > "$tmp"
    mv "$tmp" "$file"

    echo "  + $(echo "$file" | sed 's|^stories/rift-cities/||' | sed 's|^templates/story/|tmpl/|')"
    ADDED=$((ADDED + 1))
}

echo "╔═══════════════════════════════════════╗"
echo "║   Metadata Migration — Lorekeeper     ║"
echo "╚═══════════════════════════════════════╝"
echo ""

# Process ALL story directories
for story_dir in stories/*/; do
    story_name=$(basename "$story_dir")
    echo "── stories/${story_name}/ ──"
    while IFS= read -r file; do
        add_frontmatter "$file"
    done < <(find "$story_dir" -name '*.md' -not -name 'CLAUDE.md' 2>/dev/null | sort)
    echo ""
done

echo "── templates/story/ ──"
while IFS= read -r file; do
    add_frontmatter "$file"
done < <(find templates/story -name '*.md' 2>/dev/null | sort)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Added: ${ADDED} | Already had frontmatter: ${ALREADY} | Skipped: ${SKIPPED}"
echo "Done."
