# find-html-css: review notes (index.html, css/style.css x src/ui/ui.js, src/main.js)

Read-only review. Scratch files live beside this file's parent (scratchpad/): xref.mjs (id/class cross-reference),
card.html (computed-style probe), cdp.mjs (drives the real game in headless google-chrome over CDP, server.js on port 5197).
Repo untouched (git status clean when last checked).

## Covered so far (read in full, line by line)
- index.html 1-137
- css/style.css 1-443
- src/ui/ui.js 1-726
- src/main.js 1-1506
- src/loading.js, src/ui/portraits.js (whole), src/render/perf.js 1-60 and 95-140 (DOM use only), vercel.json, sw.js, server.js head
- src/score.js (whole), SUPPORT and unit rows of src/config.js (for text checks only)

## Findings held (all confirmed unless marked)

F1 BUG (confirmed in browser). Enter pressed while a button has focus does two things.
  main.js:663 `if (k === 'enter') app.startBattle();` (window keydown, no preventDefault) and main.js:661 (`ui.showEnd`).
  A clicked button keeps focus unless its handler blurs it; ui.js:121 (#btnHelp), :123 (#btnSound), :176 (brush chips),
  :169 (team tabs), :250 (inspector Rotate/Delete), :206 (Clear) do not blur.
  Measured: click Sound (muted, class off) then Enter -> mode 'battle' AND sound un-muted (off=false).
  Click Help, Esc, Enter -> battle starts AND the help dialog opens over it (modalOpen true, battle halted).
  Fix: `e.preventDefault()` where the handler consumes Enter (main.js:661, :663); optionally return early when
  e.target is a button. No golden change. Confidence high.
  STILL TO TEST: Rotate/Delete focused + Enter (click lands after startBattle -> groupsChanged -> previewDirty ->
  frame loop main.js:1342 rebuildPreview() replaces the live battle Sim; no mode guard there).

F2 BUG (confirmed in browser). Stale tooltip on the Attackers box after a battle.
  ui.js:431 sets `orcForce.title = ... 'The horde routs at 1% strength (white mark)'` in battle; the setup branch
  ui.js:417-421 resets orcRout/orcLbl but not orcForce.title. Measured after End battle: mode setup, title still set,
  white mark hidden. Fix: `orcForce.title = '';` in the setup branch. No golden change. Confidence high.

F3 BUG, visual (confirmed, computed style). style.css:155 `.card span { display:block; color:var(--dim); font-size:11px }`
  also matches `<span class="nm">` inside `.card b` (ui.js:144), so unit names on palette cards render 11px dim gray, not
  the 13px text color that style.css:115 `.card b { font-size: 13px }` asks for. Introduced by commit 6eb9146, which
  wrapped the name in a span (before: `<b>${d.name}</b>`). Computed: `.card .nm` 11px rgb(141,152,163).
  Fix: scope the rule to the description: `.card > div > span`. Changes the look (owner should see it). Medium confidence
  that it is unintended.

F4 DEAD. style.css:92 `#btnSkip {...}`: no such element in HTML or JS. style.css:226 `.ap-head .dim`: nothing creates
  class dim (ap-head is `<b>Artillery</b>` + close button, ui.js:342-343). index.html:77 id="brushTip" and :83 id="oobSec":
  never referenced by JS, CSS or tools. Remove. Confidence high.

F5 DEAD (static-analysis leads, confirmed by reading). main.js:813 `const z` unused; :820 `z` unused; :907 `b = groupBounds(g)`
  unused (a wasted call per formation per frame); :1349/:1361 `simDt` written, never read. ui.js:11 `export function reachOf`
  is only used inside ui.js (drop export). portraits.js PORTRAIT_KEYS: keep, tools/portraits.py reads it by regex.

F6 DEBT/DOC. style.css:403 comment "developer menu (temporary): one switch per siege rule" sits over .set-row, which is the
  Settings menu (graphics quality, seed; ui.js:650-664). No developer menu exists. style.css:189 and ui.js:193, main.js:979
  comments still call the button "Advanced"; it is labeled "Edit garrison".

F7 A11Y (confirmed: 39 of 39 visible inputs/selects have no label, aria-label or title).
  index.html:29-30 `<span class="lbl">Scenario</span><select id="preset">`, :75 Formation size; ui.js sel/num/addNum rows
  (245, 264, 272) use div+span; roster inputs ui.js:227; settings seed ui.js:660.
  Fix: `<label class="lbl" for="preset">`, `for="brushCount"`; build .opt rows as `el('label','opt')`; `inp.setAttribute('aria-label', d.name)`.
  Also: ui.js:229 and :343 close buttons have text "✕" + title only (add aria-label, as ui.js:581 does);
  ui.js:243 `<i class="info" tabindex="0">` is focusable but bindTip (ui.js:59-70) listens only to mouseenter/mouseleave
  (measured: focused, tooltip stays hidden); #btnSound has no aria-pressed; welcome and end dialogs have no role="dialog"
  (help has), focus is not moved into a dialog and background stays tabbable.
  Not issues: lang="en" present; no <form>, so missing type="button" is harmless.

F8 TEXT (conventions in CLAUDE.md). index.html:5 title uses an em dash. ui.js:573 help tab "Enemy" (vocabulary: not "the enemy");
  ui.js:522 "it flees" (rout); ui.js:564 "If the Deeping Wall falls" and :565 "can break it down" (breached);
  ui.js:710 "Rounds fired" (not "rounds"); ui.js:97 `Best ${b.score}` not through fmt() while the report uses fmt (ui.js:694);
  index.html:63 button "Report" and :118 "Got it" do not start with a verb; ui.js:92 tooltip sentence without a period.
  main.js:369 toast "Fire mode: ..." and :304 "...: none left" use a colon where the separator is " · ".

F9 DEBT. Layout numbers repeated between CSS and main.js: insets() main.js:87 {l:316,r:336,t:54,b:120} vs style.css:52 (54px),
  :101 (#left 12+292), :102 (#right 12+312); literal 54/60 at main.js:619, :1078, :1095, :1259; style.css:274 (338px), :396 (328px),
  :261 (#grpbar bottom 206px = minimap height), :288 (#hint bottom 130px = cmdbar height).
  Duplicated strings: mode descriptions ui.js:107-108, :519, :602-603; command-points tooltip ui.js:285, :315, :527;
  pause icon index.html:35 and ui.js:406; castle path index.html:19 and ui.js:599.

## Ruled out
- Duplicate ids: none. Ids used in JS but absent: none (cpVal/cpBar/cpRate/mClose/wl*/m*/perf/perfCopy are created in JS).
- [hidden] on elements with an author display value: every one has a `[hidden]{display:none}` rule (waveBox, grpbar, modal,
  coach, settingsMenu, cpbox, right sections).
- Repeated selectors: all are media/@supports variants or additive (.brand 53/69, .force.orc .bar i 74/76); none overridden whole.
- CSP (vercel.json): no inline <script>; inline style attributes allowed by 'unsafe-inline'; data: favicon allowed by img-src;
  fetch/createImageBitmap same-origin; service worker under script-src 'self'; no web fonts loaded. Nothing blocked.
- innerHTML sinks: all strings are internal; localStorage values are validated (loadBest) or used as numbers/values only.

## Open leads (next)
1. Rotate/Delete focused + Enter replacing the live battle sim (F1 extension).
2. Tooltip left showing when its node is removed by a re-render (bindTip has no cleanup).
3. Losses legend drawn on the canvas at main.js:1030 (vw-246, y 62-106) sits under the toast feed (#feed right 14, top 66).
4. Top bar vs roster totals disagree on one screen: Defenders 497 (sim.defCombat, no caches) vs "Defenders · 501"
   (ui.js:203 counts caches); Attackers 18,104 vs 18,106.
5. Space with a focused button in battle (main.js:669 does preventDefault; check that the button is not also clicked).
