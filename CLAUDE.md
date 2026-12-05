# Working in this folder

This folder is the whole project. There is no internet and nothing to install. Already here:
- `BRIEF.md`: what to build. Read it first, completely.
- `GUIDE.md`: proven techniques for games and interactive visuals in the browser. Read it before you write code.
- `app/`: the deliverable. `app/vendor/three/` holds three.js. A static web server already serves `app/` at
  `http://localhost:8000/`; just save files and reload.
- `playwright-cli`: drives a real Chrome so you can open, play and screenshot your page. See the `playwright-cli`
  skill and "Testing" below.
- Two QA agents, `playtester` and `art-director` (Agent tool). They did not build the piece and judge it with fresh
  eyes. You cannot judge your own work fairly: they decide when it is good enough, not you.
- `git` for snapshots.

You work alone for several hours with no human to ask. Make decisions yourself, write them down, and keep going.

## Time

`cat .deadline` shows the end time; `date` shows now. Check both at every milestone.
- In the last 25% of the time: no new features. Only polish, fixes and the final QA round.
- At the deadline the piece must be in a finished, working state. A smaller finished piece beats a bigger broken one.

## Memory: PLAN.md and JOURNAL.md

Your context will be compacted several times. Anything not written in a file may be lost.
- `PLAN.md`: the concept, the milestones with a "done when" line each, and a cut list (what to drop first if time runs
  short). Update it when the plan changes.
- `JOURNAL.md`: append an entry after every milestone and every QA round: time, what you did, what QA found, what
  you decided, what is next. Keep entries short.
- After a compaction, or when unsure what to do next: re-read `BRIEF.md`, `PLAN.md` and the end of `JOURNAL.md`.

## Process

1. **Concept** (about 15 minutes). In `PLAN.md`, pitch three different concepts. For each: the hook in one line, the
   core interaction, the "wow" moment, what the idle/attract mode shows, and the biggest technical risk. Pick the one
   with the strongest first five seconds that you can make excellent in the time. Write why. Then write milestones.
2. **M1 – core slice.** The core interaction working end to end in the browser, rough visuals allowed. Test it yourself
   with playwright-cli. Commit. Then run the `playtester`.
3. **M2 – look and feel.** Art direction: palette, lighting, typography, motion. Make it beautiful. Commit. Then run
   the `art-director`.
4. **M3 – depth and juice.** Progression or discovery, feedback on every action, sound, transitions, the attract mode,
   start/end/restart states. Commit. Run both QA agents.
5. **M4 – harden and polish.** Phone size, resize, touch, keyboard, performance, no console errors, reduced motion.
   Commit. Final QA round with both agents.
6. **Finish.** Fix every blocker from the final round, run that agent again to confirm, write the final summary in
   `JOURNAL.md`.

If time remains after M4, do another polish round driven by the art-director's top items, never by new features.

## Quality assurance rules

- After each milestone, ask a QA agent through the Agent tool. Tell it the milestone, what the piece is meant to do,
  and how to play it. Do not tell it what you think is good; let it find out.
- QA agents write their report to `qa/NN-<agent>.md` (NN = 01, 02, ...). Read the whole report.
- Treat every finding seriously. Fix it, or write in `JOURNAL.md` why you reject it. Blockers and majors must be fixed.
- You are not done until the latest `playtester` report has no blockers and the latest `art-director` report rates
  the first impression at least 4 of 5, or the time is up.
- Run one QA agent at a time, in the foreground: call the Agent tool normally (never in the background) and the call
  returns when the report is written. There is nothing to schedule or poll; just wait for the result.
- A QA round takes about 15 minutes. That is part of your time budget, so plan for about six rounds in total.

## Testing it yourself

Between QA rounds, check your own changes quickly:

```sh
playwright-cli open http://localhost:8000/      # once; the browser stays open between commands
playwright-cli reload                           # after you change files
playwright-cli screenshot --filename=shots/now.png
playwright-cli console                          # errors and warnings
playwright-cli mousemove 640 360                # also: click, press ArrowLeft, mousedown, mouseup, resize 390 844
playwright-cli eval "() => JSON.stringify(window.__debug)"
```

Then open the screenshot with the Read tool and look at it: you cannot judge a visual from its source. Take two or
three screenshots a moment apart to see motion. Notes on this environment:
- Chrome runs headless with software WebGL (SwiftShader) on a few CPU cores. Frame rates here are much lower than on
  a real laptop GPU, so use them only to spot big regressions. Keep the rendering lean anyway.
- "GPU stall due to ReadPixels" warnings come from taking screenshots, not from your code. Ignore them.
- Add `<link rel="icon" href="data:,">` to the page head, or Chrome reports a missing favicon.
- Headless Chrome plays no sound you can hear. Check audio code by reading it and by checking the console.

## Commits

`git init` once, then commit after every milestone and before any risky change, with a message saying what works.
If a change makes things worse, go back.
