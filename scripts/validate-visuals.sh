#!/bin/bash
# validate-visuals.sh
# Validates visuals.md format and checks panel coverage against the image gallery manifest.
#
# Usage:
#   ./scripts/validate-visuals.sh stories/{story}/scenes/{scene}/visuals.md
#   ./scripts/validate-visuals.sh stories/{story}  (validates all scenes in that story)
#   (no args = checks all staged visuals.md files)

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

ERRORS=0
WARNINGS=0

validate_visuals() {
    local file="$1"
    local scene_dir
    scene_dir=$(dirname "$file")
    local scene_name
    scene_name=$(basename "$scene_dir")

    echo ""
    echo "━━━ Validating visuals: ${scene_name} ━━━"

    if [ ! -f "$file" ]; then
        echo -e "${RED}FAIL${NC}: File not found: $file"
        ERRORS=$((ERRORS + 1))
        return
    fi

    # --- Format Validation ---
    echo -e "${CYAN}Format checks:${NC}"

    # Check frontmatter exists
    if ! head -1 "$file" | grep -q "^---"; then
        echo -e "  ${RED}FAIL${NC}: Missing YAML frontmatter"
        ERRORS=$((ERRORS + 1))
    else
        echo -e "  ${GREEN}PASS${NC}: Has frontmatter"
    fi

    # Extract all page headers
    local page_headers
    page_headers=$(grep -n "^## Page" "$file" || true)
    local page_count
    page_count=$(echo "$page_headers" | grep -c "^" || echo "0")

    if [ "$page_count" -eq 0 ]; then
        echo -e "  ${RED}FAIL${NC}: No page headers (## Page N) found"
        ERRORS=$((ERRORS + 1))
        return
    fi
    echo -e "  ${GREEN}PASS${NC}: Found $page_count page sections"

    # Extract all panel headers
    local panel_headers
    panel_headers=$(grep -n "^### Panel" "$file" || true)
    local panel_count
    panel_count=$(echo "$panel_headers" | grep -c "^" || echo "0")

    if [ "$panel_count" -eq 0 ]; then
        echo -e "  ${RED}FAIL${NC}: No panel headers (### Panel N.M) found"
        ERRORS=$((ERRORS + 1))
        return
    fi
    echo -e "  ${GREEN}PASS${NC}: Found $panel_count panels"

    # Validate panel header format: ### Panel N.M — Name [optional (size)]
    local bad_panels=0
    while IFS= read -r line; do
        local linenum="${line%%:*}"
        local content="${line#*:}"
        # Must match: ### Panel <digits>.<digits> — <name>
        if ! echo "$content" | grep -qE "^### Panel [0-9]+\.[0-9]+ — .+"; then
            echo -e "  ${RED}FAIL${NC}: Line $linenum: Bad panel format: $content"
            echo -e "         Expected: ### Panel N.M — Beat Name [(optional size)]"
            ERRORS=$((ERRORS + 1))
            bad_panels=$((bad_panels + 1))
        fi
    done <<< "$panel_headers"

    if [ "$bad_panels" -eq 0 ]; then
        echo -e "  ${GREEN}PASS${NC}: All panel headers follow format"
    fi

    # Check each panel has a Full prompt
    local panels_without_prompt=0
    local current_panel=""
    while IFS= read -r line; do
        if echo "$line" | grep -qE "^### Panel"; then
            if [ -n "$current_panel" ]; then
                panels_without_prompt=$((panels_without_prompt + 1))
                echo -e "  ${RED}FAIL${NC}: Panel $current_panel missing **Full prompt:**"
            fi
            current_panel=$(echo "$line" | grep -oE "Panel [0-9]+\.[0-9]+" | sed 's/Panel //')
        fi
        if echo "$line" | grep -q "^\*\*Full prompt:\*\*"; then
            current_panel=""
        fi
    done < "$file"
    if [ -n "$current_panel" ]; then
        panels_without_prompt=$((panels_without_prompt + 1))
        echo -e "  ${RED}FAIL${NC}: Panel $current_panel missing **Full prompt:**"
    fi

    if [ "$panels_without_prompt" -eq 0 ]; then
        echo -e "  ${GREEN}PASS${NC}: All panels have Full prompt"
    else
        ERRORS=$((ERRORS + panels_without_prompt))
    fi

    # Check prompt content follows blockquote format
    local prompts_without_blockquote=0
    local in_prompt=0
    local prompt_linenum=0
    while IFS= read -r line; do
        prompt_linenum=$((prompt_linenum + 1))
        if echo "$line" | grep -q "^\*\*Full prompt:\*\*"; then
            in_prompt=1
            continue
        fi
        if [ "$in_prompt" -eq 1 ]; then
            if echo "$line" | grep -q "^>"; then
                in_prompt=0
            elif [ -n "$line" ]; then
                echo -e "  ${YELLOW}WARN${NC}: Line $prompt_linenum: Prompt not in blockquote (> prefix): ${line:0:60}..."
                WARNINGS=$((WARNINGS + 1))
                prompts_without_blockquote=$((prompts_without_blockquote + 1))
                in_prompt=0
            else
                in_prompt=0
            fi
        fi
    done < "$file"

    if [ "$prompts_without_blockquote" -eq 0 ]; then
        echo -e "  ${GREEN}PASS${NC}: All prompts use blockquote format"
    fi

    # --- Coverage Check (against manifest) ---
    echo ""
    echo -e "${CYAN}Coverage checks:${NC}"

    local panels_dir="$scene_dir/panels"
    local manifest="$panels_dir/manifest.json"

    # Collect all panel IDs from visuals.md
    local panel_ids
    panel_ids=$(grep -oE "^### Panel [0-9]+\.[0-9]+" "$file" | sed 's/### Panel //')

    # Collect all page numbers
    local page_nums
    page_nums=$(echo "$panel_ids" | cut -d. -f1 | sort -un)

    local total_pages
    total_pages=$(echo "$page_nums" | wc -l | tr -d ' ')
    echo -e "  Pages in visuals: $total_pages ($page_nums)"
    echo -e "  Panels in visuals: $panel_count"

    if [ ! -f "$manifest" ]; then
        echo -e "  ${YELLOW}WARN${NC}: No manifest.json found at $manifest"
        echo -e "  ${YELLOW}WARN${NC}: Cannot check image coverage — no images uploaded yet"
        WARNINGS=$((WARNINGS + 1))
    else
        # Parse manifest for panel assignments
        local assigned_panels
        assigned_panels=$(python3 -c "
import json, sys
with open('$manifest') as f:
    m = json.load(f)
panels = set()
pages = set()
for fname, meta in m.items():
    p = meta.get('panel', '')
    if p.startswith('page-'):
        pages.add(p.replace('page-', ''))
    elif p:
        panels.add(p)
print('PANELS:' + ','.join(sorted(panels)))
print('PAGES:' + ','.join(sorted(pages, key=lambda x: int(x) if x.isdigit() else 0)))
" 2>/dev/null || echo "")

        local manifest_panels
        manifest_panels=$(echo "$assigned_panels" | grep "^PANELS:" | sed 's/^PANELS://')
        local manifest_pages
        manifest_pages=$(echo "$assigned_panels" | grep "^PAGES:" | sed 's/^PAGES://')

        echo -e "  Manifest panel images: ${manifest_panels:-none}"
        echo -e "  Manifest page images: ${manifest_pages:-none}"

        # Check which panels from visuals are missing in manifest
        local missing_panels=0
        local covered_panels=0
        for pid in $panel_ids; do
            local page_num="${pid%%.*}"
            # Check if this panel has a direct image OR if its page has a page-level image
            if echo ",$manifest_panels," | grep -q ",$pid,"; then
                covered_panels=$((covered_panels + 1))
            elif echo ",$manifest_pages," | grep -q ",$page_num,"; then
                covered_panels=$((covered_panels + 1))
            else
                missing_panels=$((missing_panels + 1))
            fi
        done

        echo ""
        echo -e "  Coverage: ${covered_panels}/${panel_count} panels have images (panel-level or page-level)"

        if [ "$missing_panels" -gt 0 ]; then
            echo -e "  ${YELLOW}INFO${NC}: $missing_panels panels without images:"
            for pid in $panel_ids; do
                local page_num="${pid%%.*}"
                if ! echo ",$manifest_panels," | grep -q ",$pid,"; then
                    if ! echo ",$manifest_pages," | grep -q ",$page_num,"; then
                        echo -e "    - Panel $pid (page $page_num)"
                    fi
                fi
            done
        else
            echo -e "  ${GREEN}PASS${NC}: All panels covered by images"
        fi

        # Check for pages in visuals that have no coverage at all
        echo ""
        local uncovered_pages=0
        for pg in $page_nums; do
            local page_has_image=0
            # Check page-level image
            if echo ",$manifest_pages," | grep -q ",$pg,"; then
                page_has_image=1
            fi
            # Check any panel-level image for this page
            if [ "$page_has_image" -eq 0 ]; then
                for pid in $panel_ids; do
                    if [ "${pid%%.*}" = "$pg" ]; then
                        if echo ",$manifest_panels," | grep -q ",$pid,"; then
                            page_has_image=1
                            break
                        fi
                    fi
                done
            fi
            if [ "$page_has_image" -eq 0 ]; then
                uncovered_pages=$((uncovered_pages + 1))
                echo -e "  ${YELLOW}WARN${NC}: Page $pg has no images (neither page-level nor panel-level)"
                WARNINGS=$((WARNINGS + 1))
            fi
        done

        if [ "$uncovered_pages" -eq 0 ]; then
            echo -e "  ${GREEN}PASS${NC}: All pages have at least one image"
        fi

        # Check for orphan images in manifest (not matching any panel in visuals)
        local orphans
        orphans=$(python3 -c "
import json
with open('$manifest') as f:
    m = json.load(f)
panel_ids = set('$panel_ids'.split())
page_nums = set('$(echo "$page_nums" | tr '\n' ' ')'.split())
orphans = []
for fname, meta in m.items():
    p = meta.get('panel', '')
    if not p:
        continue
    if p.startswith('page-'):
        pg = p.replace('page-', '')
        if pg not in page_nums:
            orphans.append(f'{fname} (panel={p}, no page {pg} in visuals)')
    else:
        if p not in panel_ids:
            orphans.append(f'{fname} (panel={p}, not in visuals)')
for o in orphans:
    print(o)
" 2>/dev/null || echo "")

        if [ -n "$orphans" ]; then
            echo ""
            echo -e "  ${YELLOW}WARN${NC}: Orphan images in manifest (linked to panels not in visuals):"
            while IFS= read -r orphan; do
                echo -e "    - $orphan"
                WARNINGS=$((WARNINGS + 1))
            done <<< "$orphans"
        fi
    fi
}

# --- Main ---

if [ $# -eq 0 ]; then
    # Check staged visuals.md files
    staged=$(git diff --cached --name-only --diff-filter=ACM 2>/dev/null | grep "visuals.md$" || true)
    if [ -z "$staged" ]; then
        echo "No visuals.md files staged. Nothing to validate."
        exit 0
    fi
    while IFS= read -r f; do
        validate_visuals "$f"
    done <<< "$staged"
elif [ -d "$1" ]; then
    # Directory given — find all visuals.md in scenes
    find "$1" -path "*/scenes/*/visuals.md" -not -path "*/_template/*" | sort | while IFS= read -r f; do
        validate_visuals "$f"
    done
else
    # Single file given
    validate_visuals "$1"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ "$ERRORS" -gt 0 ]; then
    echo -e "${RED}RESULT: FAIL${NC} — $ERRORS errors, $WARNINGS warnings"
    exit 1
elif [ "$WARNINGS" -gt 0 ]; then
    echo -e "${YELLOW}RESULT: PASS with warnings${NC} — $WARNINGS warnings"
    exit 0
else
    echo -e "${GREEN}RESULT: PASS${NC} — all checks passed"
    exit 0
fi
