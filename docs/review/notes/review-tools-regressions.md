# Review of the tools worktree (/home/user/hd-wt/tools, branch part6-tools) -- lens: REGRESSIONS

Task: read-only review of the 63 commits cb4870c..HEAD (5b1b502). Change nothing in the worktree.
Step 1 (started): read `git log --stat`, then each commit's diff oldest first, grouped by file:
 checks.js/autopilot.js -> headless/golden/matrix -> lab/plot/shots/uicheck/browser/maplint -> tools/assets -> sw.js/server.js/site -> docs.
For each: try to break it (callers, second sites, 0-valued team/index, leaks, wording).
