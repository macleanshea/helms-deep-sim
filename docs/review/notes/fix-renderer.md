# fix-renderer: running notes (worktree /home/user/hd-wt/render, branch part6-render, base cb4870c)

Step 1. Read `git log cb4870c..HEAD`: empty, no earlier fix commits in this worktree. Printed the list
(14 findings) to scratchpad/fixlist-renderer.txt. Order planned: hdr-fallback, low-quality-keeps-post
(same code), dead-fields, torch-cap, thumb-torchlight, lights comment, magic numbers, camera cache key,
assets awaited, assets jsdoc, then the ones that need files outside src/render (context loss -> main.js,
perf clamp -> main.js, zoom anchor -> main.js, README).
