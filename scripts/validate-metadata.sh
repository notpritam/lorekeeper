#!/bin/bash
# validate-metadata.sh
# Validates that story markdown files have required YAML frontmatter metadata.
#
# Usage:
#   ./scripts/validate-metadata.sh [stories/rift-cities]   # validate specific story
#   ./scripts/validate-metadata.sh --staged                 # validate staged .md files only
#   ./scripts/validate-metadata.sh --all                    # validate all stories + templates

set -uo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

ERRORS=0
WARNINGS=0
CHECKED=0
SKIPPED=0

# Files to skip (config files, not story content)
should_skip() {
    local file="$1"
    local base
    base=$(basename "$file")

    # Skip non-markdown
    [[ "$file" != *.md ]] && return 0

    # Skip project config files
    [[ "$base" == "CLAUDE.md" ]] && return 0
    [[ "$base" == "MEMORY.md" ]] && return 0
    [[ "$base" == "README.md" ]] && return 0
    [[ "$base" == "IDEATION.md" ]] && return 0
    [[ "$base" == "AGENTS.md" ]] && return 0

    return 1
}

validate_metadata() {
    local file="$1"
    local relative_path="${file#./}"

    if should_skip "$file"; then
        SKIPPED=$((SKIPPED + 1))
        return 0
    fi

    CHECKED=$((CHECKED + 1))

    # Check first line is ---
    local first_line
    first_line=$(head -1 "$file" 2>/dev/null || echo "")
    if [ "$first_line" != "---" ]; then
        echo -e "  ${RED}MISSING${NC}: $relative_path — no frontmatter block"
        ERRORS=$((ERRORS + 1))
        return 1
    fi

    # Find closing --- (line 2+)
    local close_line
    close_line=$(tail -n +2 "$file" | grep -n '^---$' | head -1 | cut -d: -f1)
    if [ -z "$close_line" ]; then
        echo -e "  ${RED}BROKEN${NC}: $relative_path — frontmatter not closed"
        ERRORS=$((ERRORS + 1))
        return 1
    fi

    # Extract frontmatter content (between the two ---)
    local fm_end=$((close_line + 1))
    local frontmatter
    frontmatter=$(head -n "$fm_end" "$file" | tail -n +2 | head -n $((fm_end - 2)))

    local has_errors=false

    # Check required fields
    if ! echo "$frontmatter" | grep -q '^about:'; then
        echo -e "  ${RED}FAIL${NC}: $relative_path — missing 'about:' field"
        has_errors=true
    else
        local about_val
        about_val=$(echo "$frontmatter" | grep '^about:' | sed 's/^about: *//' | sed 's/^"//' | sed 's/"$//')
        if [ -z "$about_val" ] || echo "$about_val" | grep -qE '^\{?FILL'; then
            echo -e "  ${YELLOW}WARN${NC}: $relative_path — 'about:' is empty or unfilled"
            WARNINGS=$((WARNINGS + 1))
        fi
    fi

    if ! echo "$frontmatter" | grep -q '^last_updated:'; then
        echo -e "  ${RED}FAIL${NC}: $relative_path — missing 'last_updated:' field"
        has_errors=true
    else
        local date_val
        date_val=$(echo "$frontmatter" | grep '^last_updated:' | sed 's/^last_updated: *//' | tr -d '"')
        if ! echo "$date_val" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'; then
            echo -e "  ${YELLOW}WARN${NC}: $relative_path — 'last_updated:' not in YYYY-MM-DD format (got: $date_val)"
            WARNINGS=$((WARNINGS + 1))
        fi
    fi

    if ! echo "$frontmatter" | grep -q '^updated_at:'; then
        echo -e "  ${RED}FAIL${NC}: $relative_path — missing 'updated_at:' field"
        has_errors=true
    fi

    if ! echo "$frontmatter" | grep -q '^change:'; then
        echo -e "  ${RED}FAIL${NC}: $relative_path — missing 'change:' field"
        has_errors=true
    fi

    if [ "$has_errors" = true ]; then
        ERRORS=$((ERRORS + 1))
        return 1
    fi

    return 0
}

# Staleness check: find files that haven't been updated since a given scene
check_staleness() {
    local story_dir="$1"
    local latest_scene="$2"

    if [ -z "$latest_scene" ]; then
        return 0
    fi

    echo ""
    echo -e "${CYAN}Staleness check (latest scene: ${latest_scene})${NC}"

    # Files that should be updated every scene
    local always_update=(
        "STATUS.md"
        "consistency/knowledge-matrix.md"
        "consistency/log.md"
        "timeline/master.md"
    )

    for rel_path in "${always_update[@]}"; do
        local file="${story_dir}/${rel_path}"
        if [ ! -f "$file" ]; then
            continue
        fi

        local updated_at
        updated_at=$(head -10 "$file" | grep '^updated_at:' | sed 's/^updated_at: *//' | tr -d '"' || echo "")

        if [ -n "$updated_at" ] && [ "$updated_at" != "$latest_scene" ]; then
            echo -e "  ${YELLOW}STALE${NC}: ${rel_path} — last updated at '${updated_at}', expected '${latest_scene}'"
            WARNINGS=$((WARNINGS + 1))
        fi
    done
}

# Determine latest scene from STATUS.md
get_latest_scene() {
    local story_dir="$1"
    local status_file="${story_dir}/STATUS.md"

    if [ ! -f "$status_file" ]; then
        echo ""
        return
    fi

    # Look for "Scenes written: N" and find the latest scene folder
    local scene_dirs
    scene_dirs=$(find "${story_dir}/scenes" -maxdepth 1 -type d -name 's[0-9]*' 2>/dev/null | sort | tail -1)
    if [ -n "$scene_dirs" ]; then
        local scene_name
        scene_name=$(basename "$scene_dirs")
        local scene_num
        scene_num=$(echo "$scene_name" | sed 's/^s\([0-9]*\).*/\1/' | sed 's/^0*//')
        echo "s$(printf '%02d' "${scene_num:-0}")"
    fi
}

# ── Main ──

echo "╔═══════════════════════════════════════╗"
echo "║   Metadata Validation — Lorekeeper    ║"
echo "╚═══════════════════════════════════════╝"

MODE="${1:---all}"

case "$MODE" in
    --staged)
        echo ""
        echo "Checking staged .md files..."
        FILES=$(git diff --cached --name-only 2>/dev/null | grep '\.md$' || true)
        if [ -z "$FILES" ]; then
            echo "No .md files staged."
            exit 0
        fi
        for file in $FILES; do
            validate_metadata "$file"
        done
        ;;
    --all)
        echo ""
        echo "Checking all story and template .md files..."
        while IFS= read -r file; do
            validate_metadata "$file"
        done < <(find stories templates -name '*.md' -not -path '*/node_modules/*' 2>/dev/null | sort)

        # Run staleness check on each story
        for story_dir in stories/*/; do
            if [ -f "${story_dir}STATUS.md" ]; then
                local_latest=$(get_latest_scene "$story_dir")
                if [ -n "$local_latest" ]; then
                    check_staleness "$story_dir" "$local_latest"
                fi
            fi
        done
        ;;
    *)
        # Assume it's a story directory path
        STORY_DIR="$MODE"
        if [ ! -d "$STORY_DIR" ]; then
            echo -e "${RED}ERROR${NC}: Directory not found: $STORY_DIR"
            exit 1
        fi
        echo ""
        echo "Checking ${STORY_DIR}..."
        while IFS= read -r file; do
            validate_metadata "$file"
        done < <(find "$STORY_DIR" -name '*.md' 2>/dev/null | sort)

        local_latest=$(get_latest_scene "$STORY_DIR")
        if [ -n "$local_latest" ]; then
            check_staleness "$STORY_DIR" "$local_latest"
        fi
        ;;
esac

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Checked: ${CHECKED} | Skipped: ${SKIPPED} | Errors: ${ERRORS} | Warnings: ${WARNINGS}"

if [ $ERRORS -gt 0 ]; then
    echo -e "${RED}FAIL${NC}: ${ERRORS} file(s) missing or have broken metadata"
    exit 1
elif [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}PASS WITH WARNINGS${NC}"
    exit 0
else
    echo -e "${GREEN}ALL CLEAR${NC}"
    exit 0
fi
