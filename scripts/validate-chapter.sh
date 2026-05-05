#!/bin/bash
# validate-chapter.sh
# Validates chapter validation.md files before allowing merge to protected branches.
# Compatible with macOS (BSD grep) and Linux (GNU grep).
#
# Usage:
#   ./scripts/validate-chapter.sh [path-to-validation.md]
#   (no args = checks all staged validation.md files)

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

validate_file() {
    local file="$1"
    local chapter_name
    chapter_name=$(basename "$(dirname "$file")")

    echo ""
    echo "━━━ Validating: ${chapter_name} ━━━"

    if [ ! -f "$file" ]; then
        echo -e "${RED}FAIL${NC}: File not found: $file"
        ERRORS=$((ERRORS + 1))
        return 1
    fi

    # Count total checkboxes (lines starting with "- [x] **" or "- [ ] **")
    local total_checks
    total_checks=$(grep -cE '^\- \[(x| )\] \*\*' "$file" 2>/dev/null | tr -d '[:space:]' || true)
    total_checks=${total_checks:-0}

    # Count passed checks
    local passed_checks
    passed_checks=$(grep -cE '^\- \[x\] \*\*' "$file" 2>/dev/null | tr -d '[:space:]' || true)
    passed_checks=${passed_checks:-0}

    # Count failed checks
    local failed_checks
    failed_checks=$(grep -cE '^\- \[ \] \*\*' "$file" 2>/dev/null | tr -d '[:space:]' || true)
    failed_checks=${failed_checks:-0}

    # Check status field
    local status
    status=$(grep 'Status.*`' "$file" | sed 's/.*`\([A-Z]*\)`.*/\1/' 2>/dev/null || echo "UNKNOWN")

    local total=$((passed_checks + failed_checks))
    echo "  Checks: ${passed_checks}/${total} passed"

    if [ "$failed_checks" -gt 0 ]; then
        echo -e "  ${RED}Failed checks:${NC}"
        grep -E '^\- \[ \] \*\*' "$file" | while IFS= read -r line; do
            local check_name
            check_name=$(echo "$line" | sed 's/.*\*\*\([A-Z_]*\)\*\*.*/\1/')
            echo -e "    ${RED}✗${NC} ${check_name}"
        done
    fi

    # Validate tracking sections are filled
    # Count non-header table rows that have actual content (not just | | | |)
    local data_rows
    data_rows=$(grep -E '^\| [^-|]' "$file" 2>/dev/null | grep -vcE '^\| (Seed|Thread|Line|Element|Secret|Ch )' || true)
    data_rows=${data_rows:-0}
    if [ "$data_rows" -lt 4 ]; then
        echo -e "  ${YELLOW}WARNING${NC}: Tracking tables appear mostly empty (${data_rows} data entries found, minimum 4 expected)"
        WARNINGS=$((WARNINGS + 1))
    fi

    # Check hook type variation (requires previous chapter's scene.md)
    local chapter_num
    chapter_num=$(echo "$chapter_name" | sed 's/[^0-9]//g' | sed 's/^0*//')
    chapter_num=${chapter_num:-0}
    if [ "$chapter_num" -gt 1 ]; then
        local prev_num=$((chapter_num - 1))
        local scene_dir
        scene_dir=$(dirname "$file")
        local parent_dir
        parent_dir=$(dirname "$scene_dir")
        local prev_scene
        prev_scene=$(find "$parent_dir" -maxdepth 2 -name "scene.md" -path "*s$(printf '%02d' $prev_num)*" 2>/dev/null | head -1)

        local current_scene="${scene_dir}/scene.md"
        if [ -f "$current_scene" ] && [ -n "$prev_scene" ] && [ -f "$prev_scene" ]; then
            local current_hook
            current_hook=$(grep "Hook Type" "$current_scene" 2>/dev/null | sed 's/.*: *//' | tr -d ' ' || echo "")
            local prev_hook
            prev_hook=$(grep "Hook Type" "$prev_scene" 2>/dev/null | sed 's/.*: *//' | tr -d ' ' || echo "")
            if [ -n "$current_hook" ] && [ -n "$prev_hook" ] && [ "$current_hook" = "$prev_hook" ]; then
                echo -e "  ${RED}FAIL${NC}: Hook type '${current_hook}' same as previous chapter"
                ERRORS=$((ERRORS + 1))
            fi
        fi
    fi

    # Final verdict for this file
    if [ "$status" = "PASS" ] && [ "$failed_checks" -eq 0 ]; then
        echo -e "  ${GREEN}PASS${NC}"
        return 0
    elif [ "$status" = "OVERRIDE" ]; then
        echo -e "  ${YELLOW}OVERRIDE${NC} — check override reason in file"
        return 0
    else
        echo -e "  ${RED}FAIL${NC} — ${failed_checks} checks incomplete, status: ${status}"
        ERRORS=$((ERRORS + 1))
        return 1
    fi
}

# Word count check on draft.md
validate_word_count() {
    local draft_file="$1"
    if [ ! -f "$draft_file" ]; then
        return 0
    fi

    # Skip if draft is still template
    local first_line
    first_line=$(head -1 "$draft_file" 2>/dev/null || echo "")
    if echo "$first_line" | grep -q "template\|placeholder\|TBD\|Draft" 2>/dev/null; then
        return 0
    fi

    local wc
    wc=$(wc -w < "$draft_file" | tr -d ' ')

    if [ "$wc" -lt 100 ]; then
        # Likely still a template/empty file
        return 0
    elif [ "$wc" -lt 3000 ]; then
        echo -e "  ${RED}FAIL${NC}: Word count ${wc} below minimum (3000)"
        ERRORS=$((ERRORS + 1))
    elif [ "$wc" -gt 4500 ]; then
        echo -e "  ${YELLOW}WARNING${NC}: Word count ${wc} above target max (4500)"
        WARNINGS=$((WARNINGS + 1))
    else
        echo -e "  ${GREEN}OK${NC}: Word count ${wc}"
    fi
}

# Main execution
echo "╔══════════════════════════════════════╗"
echo "║   Chapter Validation — Rift Cities   ║"
echo "╚══════════════════════════════════════╝"

if [ $# -gt 0 ]; then
    # Validate specific file(s)
    for file in "$@"; do
        validate_file "$file"
        draft_dir=$(dirname "$file")
        validate_word_count "${draft_dir}/draft.md"
    done
else
    # Check all staged validation.md files in the rift-cities story
    STAGED_FILES=$(git diff --cached --name-only 2>/dev/null | grep 'stories/rift-cities/scenes/s[0-9].*/validation.md' || true)

    if [ -z "$STAGED_FILES" ]; then
        echo ""
        echo "No chapter validation files staged. Skipping chapter checks."
        exit 0
    fi

    for file in $STAGED_FILES; do
        validate_file "$file"
        draft_dir=$(dirname "$file")
        validate_word_count "${draft_dir}/draft.md"
    done
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ERRORS -gt 0 ]; then
    echo -e "${RED}BLOCKED${NC}: ${ERRORS} error(s), ${WARNINGS} warning(s)"
    echo "Fix validation issues before merging to protected branch."
    exit 1
elif [ $WARNINGS -gt 0 ]; then
    echo -e "${YELLOW}PASS WITH WARNINGS${NC}: ${WARNINGS} warning(s)"
    exit 0
else
    echo -e "${GREEN}ALL CLEAR${NC}"
    exit 0
fi
