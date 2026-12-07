# Helm's Deep — notes for working in this repository

## Working in sessions: keep the work recoverable

A session can fail or be cut off at any moment and take its uncommitted work with it. Work so that
a new session can pick up exactly where the last one stopped, without asking.

- **Open a pull request at the start of a session**, before doing the work itself: push the working
  branch and open a draft. If the branch already has an open pull request, or the session continues
  earlier work, use that one instead of opening another.
- **Commit and push to it very often**: after each working step (a fix, a passing check, a finished
  piece of a larger change), not at the end of the task. Nothing of value should exist only in the
  container. A commit that leaves a check failing is fine if the log says so.
- **Keep a detailed log**: `docs/worklog.md` on the branch (newest entry last), with the pull
  request description kept in step with it at every push. Each entry records what was done, what was
  measured, what is broken, what was tried and dropped and why, the decisions made and why, and the
  questions still open.
- **Keep a "Next" list at the top of the log**: the exact next steps in order, with the commands to
  run and the files involved, updated before each push.
- **Picking up work**: read `docs/worklog.md` first (then the pull request's description, commits
  and comments) and start from its Next list.
- **Deployments are made on purpose, not by pushing.** Vercel does not deploy pushes to `claude/*`
  branches (`vercel.json`, `git.deploymentEnabled`; leave that in place), so pushing often costs
  nothing. Create one preview when a pull request is marked ready, when a change to what the player
  sees is ready for the owner to look at, or when asked, and put its URL in the pull request
  description: with the Vercel connector, `create_deployment` from the Git source (project
  `helms-deep-sim`, the branch and the commit), then `get_deployment` until it is ready. Without the
  connector, say so; the owner can use "Create Deployment" on the project's Deployments page.
- **Never push on a timer.** Notes and snapshots are committed with the work they belong to, or
  pushed at most twice an hour.

## Checks in proportion, and work handed out by difficulty

- **Check in proportion to the change.** A change to text, a label or spacing gets a look in the browser and goes to
  a preview: no full suite. Run the checks that could be moved by what was changed, and no others:
  - `npm run golden` and `npm run checks`: only when the simulation, the map or a scenario changed (`src/sim`,
    `src/map.js`, `src/scenarios.js`, `src/config.js`). `npm run checks` takes 20 minutes or more.
  - `npm run uicheck`: only when a control, the tutorial's steps or logic, or the setup flow changed. It takes about
    11 minutes in a cloud session: run it in the background with 20 minutes allowed.
  - `npm test` is quick and is always worth running.
  Say which checks were run and which were left out, and why.
- **Hand work to subagents where it can run side by side.** Pieces that do not depend on one another go to separate
  subagents at the same time (each in its own git worktree when they edit the same files); a single small change is
  done directly, since a subagent's briefing would cost more than the change.
- **Choose each subagent's model by the difficulty of its piece:** the smallest model for mechanical edits (a string,
  a style rule, a removal), a mid model for a contained feature, the strongest for work that needs design or touches
  many parts. The lead checks what comes back before it is pushed.

## UI text conventions

These apply to every string a player reads: labels, buttons, tooltips, toasts, alerts, banners, help,
the battle report, and text drawn on the map. New text should match them.

### Principles

- **Concise.** Two lines at most where the text is shown. If an idea needs more, split it or
  reformat it rather than letting it run on.
- **Consistent.** One voice, one tense per kind of text, one name per thing (see the vocabulary).
- **Informative.** Text must earn its place. Nothing that restates what is beside it, no tooltip on
  a control that explains itself, no confirmation of something the screen already shows.

### Rules

- **American English** (armor, center, defense, canceled). This goes for comments and docs too.
- **Sentence case** everywhere. Names of units, commands and scenarios take capitals only where
  they stand as labels (Machine Gunner, Focus Fire, First Night). In running text and alerts they
  are ordinary words ("Uruk captain killed", "costs 4 command points"), except when naming a
  command by its button ("use Focus Fire").
- **Alerts, toasts and banners** are fragments: no end punctuation, no exclamation marks. The form
  is "what happened · where" ("Ladders up · cliff end", "Gate at 50%"). Use a present participle
  for what is under way ("Catapults firing · center") and a past participle for what is done
  ("Wall breached · center"). Color and sound carry urgency, not wording.
- **Sentences** (card descriptions, tooltips, help, the report's subtitle) are full, short, and end
  with a period. Plain words, active voice, imperatives for instructions ("Drag a circle on the
  map."). No "we"; "you" and "your" only where needed.
- **Buttons** start with a specific verb ("Begin battle", "Back to setup", "Edit garrison").
- **Tooltips** only where they add something: a title, the hotkey, and at most two short sentences.
  Never the only place for something the player needs in order to act.
- **Separator:** " · " between the parts of a label or alert. No em dashes in UI strings ("—" is
  only the placeholder for an empty value).
- **Numbers:** numerals, with a space before the unit ("150 m", "40 s", "30 mm"), "pts" for
  requisition, "50%" for shares, mm:ss for clocks, an en dash for ranges ("60–650 m"). Format
  counts with `fmt()`.
- **Hints** (the bar shown while a tool is armed) read "**Name** · what to do · right-click to cancel". The placement hint in setup leaves off the last part.
- **What a card shows is not repeated in its description.** Range, blast radius, re-arm range and
  cost appear as indicators on the unit's card; the description says what the numbers do not.

### Vocabulary

| Use | For | Not |
| --- | --- | --- |
| Defenders, Attackers | the two sides, as labels and in stats | |
| garrison, horde | the whole defending force, the whole attacking force | host, the enemy |
| platoon, company | a group of defenders, a group of attackers | |
| formation | a group placed in setup | |
| battery | a group of mortars or howitzers | section |
| wall section | a piece of the Deeping Wall | |
| the Hornburg | the fortress | the keep |
| keep end, center, cliff end, Hornburg | the four sectors named in alerts | |
| ammo | what troops fire; they re-arm at an Ammo Cache or ammo crate | ammunition, rounds |
| rout, routed | troops or the horde giving up | break, flee, run |
| pinned, wavering | the other morale states | suppressed |
| breached | any gate, door, culvert or wall forced open | fallen, broken, blown, down |
| command points, requisition (pts) | the two currencies | |
| support, support call | air strikes, gunships, resupply, reinforcements | strikes |
| fire mode | At will, Hold to 150 m, Hold to 75 m, Hold fire (artillery: Auto, Target, Hold) | fire discipline, stance |
| dawn | the moment the defenders win by holding out | relief |
| Victory, Defeat | the two results | |

"keep end" is the one place "keep" survives: beside the sector "Hornburg", "Hornburg end" was too
easy to misread in the feed.

### Where the text lives

- `src/config.js`: unit names and descriptions, the attackers' tooltip (`note`, `counter`), weapon
  names, support calls.
- `src/scenarios.js`: scenario names and briefs, wave names, the nouns of a wave's note (`NOTABLE`).
  `src/score.js`: score lines.
- `src/sim/*.js`: battle alerts (`_alert(...)` and pushed events); in `sim.js` also the sector
  names, the batteries' labels, and the result's reason (`_finish`), which is the report's subtitle.
- `src/main.js`: toasts, hints, banners, the fire-mode names (`STANCES`), and labels drawn on the map.
- `src/ui/ui.js`: panels, tooltips, help, settings, the battle report. `index.html`: static labels.
- `src/render/perf.js`: the performance overlay and the benchmark's table.

`tools/checks.js` reads alert wording (the surge alert and the sector names): change it with them.
The place names in `src/map.js` are part of the golden hash.

### Checking a change to text

Run `npm run golden` and `npm run checks` (behavior must not move), then look at the text on
screen: wrapping is the usual failure, and it only shows in the browser.
