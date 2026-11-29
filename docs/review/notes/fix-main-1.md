# fix-main-1: running notes (fix stage, area main-1, worktree /home/user/hd-wt/app, branch part6-app)

Step 1. Read `git log cb4870c..HEAD` (empty: no earlier fix commits in this worktree) and printed the list
(`node .../scratchpad/fixlist.js main-1`): 8 findings: edit-count-unclamped, drag-tool-canceled-throws,
orc-place-nonstrict, suggested-renumber, fallback-button-tooltip (owner's choice: skip), no-pointercancel,
preview-rebuild-mode-guard, wall-range-bonus-dup. Next: read src/main.js at each site, then fix in this order:
drag-tool-canceled-throws, no-pointercancel, preview-rebuild-mode-guard, suggested-renumber,
edit-count-unclamped + orc-place-nonstrict (one helper, fitCount), wall-range-bonus-dup (needs full golden).
