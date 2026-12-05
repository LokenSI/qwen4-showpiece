# JOURNAL

## 22:17 — start
Read BRIEF.md, GUIDE.md, CLAUDE.md. Deadline 01:47 CET (~3.5h, last 25% = polish only after ~00:55).
App is empty except vendored three.js. Writing PLAN.md with three concepts.

## 22:20 — concept chosen: PERIHELION
Gravity-surfing chain game: drag-aim a probe through a living solar system, chain planet flybys for multiplier.
Canvas 2D (reliable + fast), attract mode = AI plays demo probes forever. See PLAN.md for spec and milestones.
Next: M1 core slice.

## 22:24 — M1 core slice done
8 ES modules: world.js (pure sim, event queue), render.js (canvas 2D, pre-rendered sprites),
fx.js (pooled particles/popups/shake/hitstop/flash), sprites.js, input.js (pointer events + keys),
audio.js (stub), ai.js (attract-mode shot planner), main.js (state machine ATTRACT/PLAYING/GAMEOVER).
Design change vs PLAN: multiplier is min(chain+1, 9); escalation adds a planet every 6 chained, else +5% speed.
Self-test (playwright-cli): attract AI scores 600-900 on its own; drag-aim shows live trajectory
preview and release launches; Space starts and fires; arrows aim; P pauses; M mutes; 390x844 fits;
console 0 errors/warnings; 60fps, frameMs ~0.2.
Two bugs fixed: fx field name typo (tttl vs ttl) threw ~200 errors; `.screen{display:flex}` overrode
`[hidden]` so all screens stacked — added `[hidden]{display:none!important}`. Also wrapped
setPointerCapture in try/catch and set touch-action:none on the canvas.
Lesson: playwright-cli `click` takes a selector and `mousedown` takes no coords — use
mousemove x y / mousedown / mouseup for drags; my "broken input" was bad CLI syntax, not the game.
Next: commit, then playtester QA round 01.