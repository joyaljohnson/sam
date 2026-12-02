#!/bin/sh
# The site root shows the final invitation (Golden Thread, v4).
# v4-thread/index.html stays the one source; this writes a copy for the root
# with its ../shared/ paths pointed at shared/. Run by the Pages workflow;
# run it yourself to preview the root locally: sh build-root.sh index.html
set -e
out="${1:-_site/index.html}"
sed -e 's#\.\./shared/#shared/#g' \
    -e 's#content="https://joyaljohnson.github.io/sam/v4-thread/"#content="https://joyaljohnson.github.io/sam/"#' \
    v4-thread/index.html > "$out"
grep -q '\.\./' "$out" && { echo "build-root: a ../ path is left in $out" >&2; exit 1; }
echo "build-root: wrote $out"
