# owner-mend notes

## golden-header-wrap (tools/golden.js)
Found: real. Line 12 was 145 chars (awk length); lines 7-14 otherwise 97-104.
Changed: rewrapped lines 12-14 only (text from "suggested garrison" to "re-record them") at width 104; words checked identical by the rewrap script's assert. Lines now 102,103,95,... max 104.
Check: node --check tools/golden.js ok.
Commit: ad7f9ed

## doc-line-wrap (docs/lab/flood-part6.md, docs/engine-redesign.md)
Found: real. flood-part6.md line 5 was 129 chars (paragraph 109-112); engine-redesign.md line 471 was 141 (paragraph 106-115).
Changed: rewrapped only the edited tail of each paragraph (flood lines 4-5 at 112, now 112/108/20; engine lines 471-472 at 115, now 113/53). Words identical (script assert). Trailing newlines kept.
Commit: bc9d6a3 (amended from 71af25f for American spelling in the message)

## worklog-stale-assets (docs/worklog.md)
Found: real. docs/worklog.md line 59-60 (Next/open item 7) still says assets/support/*.webp and assets/splash/loading-source.webp are kept off the deployment, not deleted; they were deleted in 68c816b. Not edited: docs/worklog.md is outside this branch's remit. For the coordinator: item 7 should say the files were deleted by the owner's decision (68c816b), and Next item 4 (room limit) is settled at 6 (12e1ad1).

## room-check-at-limit (tools/checks.js)
Found: observation, correct as stated (owner-apply notes: 6 of 6 on Hornburg Garrison seed 2). No change; the owner chose 6. A later 7 is a real change in crowding.
