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
## 22:32 — QA round 01 fixes (all majors + minors addressed)
- Majors: radial scrim behind .screen text (readable over sun/planets); gameover gets "SCORE" label + dark-shadowed
  gold number; loss now has ring+shake+flash+hint ("lost to space · stay in the system"), crash gets its own hint
  ("crashed · pass beside a planet, not through"); coarse-pointer devices get "tap to begin"/"tap — fly again" CTA.
- Minors: bare click no longer spends a probe (moved<14px → hint); gameover CTA reworded "fly again"; one-time
  keyboard hint on first arrow; faint score-band ring around planets; launcher hidden on gameover; portrait crop
  (boxW 780, launcher +10px gutter) fills phone screens; hint wraps instead of overflowing at 390px; CLOSE/popText
  offsets separated.
- Verified: click-guard hint, 3 losses → gameover shot, phone crash + wrapped hint, console 0 messages.
- Note: my earlier "pointer input broken" was wrong playwright-cli syntax (click takes a selector; drags are
  mousemove/mousedown/mousemove/mouseup), not a game bug. Input now also guards stale pointer ids.
- Next: M2 look and feel (sun corona tightening, palette/motion pass), then art-director QA #02.

## 22:40 — M2 look and feel
- Sun corona tightened (4.6r/0.6 + 2.5r/0.8 instead of 6.4r/0.85 wash); planet sprites rotated so the shaded
  limb faces away from the sun; orbit rings 0.09, score-band rings 0.14 (readable mechanic); pre-rendered
  milky-way band + star dust; two-layer pointer parallax on stars/nebulae/band (gated by reduced motion).
- Verified at 1920×1080: title + mid-flight shots, console 0 messages. Committed.
- Next: art-director QA round 02 (needs first impression >= 4/5).

## 22:50 — QA round 02 fix batch + eclipse scrim
- QA02 (art-director): first impression 2/5. Blockers: aim preview was a straight ruler; PAUSED illegible over sun.
  Majors: star had no bloom; attract popups collided with title; phone portrait didn't recompose. Minors: probe a
  speck; gameover rhythm; sun halo washing SCORE.
- Fixed: aim preview now integrates the real sim (simulatePath, taper+fade, ghost ring + "+N" label at first graze
  planet, gold charge ring at escape power); sun bloom + anamorphic streak; attract popText suppressed in attract;
  portrait gutter (launcher ≥52px from edge) + hint balance at ≤480px; probe head bloomed + persistent trail ribbon
  (dead probes fade via pr.deadMult); gameover rhythm (SCORE label hugs the gold number, CTA separated).
- Eclipse scrim: multi-layer DOM radial gradients on .screen/#paused/#gameover compute but DO NOT PAINT in this
  headless Chrome (single-layer gradients and solids do). Replaced with a canvas radial scrim in render.draw keyed
  to the sun's live screen position, gated on state==='gameover' || paused. PAUSED and RUN OVER now fully legible.
- Verified: console 0 errors; attract AI ~1400/30s at fps 54-60; title/aim/trail/pause/gameover shots all good;
  phone 390×844 title + mid-drag aim good (gutter, single-line hint, charge ring, graze label). Best persisted.
- Next: commit, then playtester QA 03, art-director QA 04 (needs ≥4/5).

## 23:00 — QA round 03 (playtester) fix batch
- QA03 verdict FIX: 0 blockers, 1 major (phone CTA said "click or press space"), 6 minors.
- Fixed: CTA copy now follows coarse-pointer MQ + max-width:480px MQ + navigator.maxTouchPoints + first touch-type pointerdown (applyCtaCopy in main.js); pause clears any lingering hint; keyboard aim wraps at ±π instead of clamping so arrows reach every direction the mouse can; canvas top-band scrim in attract so orbiting planets never cross the wordmark; portrait world sits at oy=0.52·h so the launcher lives in the thumb zone; graze "+N" label anchored above the ghost-ring top so it cannot collide with the crash ×; mute button blurred after click so no focus ring lingers.
- Self-test: 390×844 shows "tap to begin", fresh 1920×1080 shows "click or press space", synthetic touch pointerdown flips both strings; paused shot has no hint over PAUSED; 100×ArrowLeft gives aim angle +0.28 with a downward preview (old clamp made that unreachable); activeElement after mute click is BODY; 0 console messages all session.
- Next: QA round 04, art-director (gate: first impression ≥ 4/5).

## 23:10 — QA round 04 (art-director) fix batch
- QA04: first impression 4/5, 0 blockers. Majors: title sun veiled by the `.screen` DOM scrim; aim-preview dots taper
  to invisibility with faint end markers; phone portrait letterboxed with launcher mid-left. Minors: pause HUD
  full-bright; game-over scrim blank wall; crash modest; attract launcher ring a smudge; purple halos clipping the
  wordmark; thin CTA margin at 1280×720.
- Fixed all three majors and five minors: removed the `#title` DOM veil (canvas top-band shade is now the single
  scrim, stops 0.62/0.3 so the sun stays incandescent); flattened the preview taper (alpha floor ~0.4 for the whole
  path, fade only the last 14%) and enlarged/brightened the crash × (warm glow sprite, 1.5× strokes) plus the graze
  ghost ring and "+N" label; recomposed portrait (s = min(w/640, h/1010), launcher anchored at (58, h−165) in the
  thumb zone, wide orbits bleed off the right edge instead of dead bands); pause dims the HUD (`#hud.dimmed` 0.38)
  under the eclipse; game-over DOM scrim lightened so the world reads as aftermath; crash now double shockwave
  rings + 0.3 flash + shake 15 + hitstop 0.07; launcher idle breath when the probe is not ready; `#title`
  padding-top drops to 5vh at ≤800px height for the 720p CTA margin.
- Verified in browser: 1920×1080 title sun incandescent, aim line alive to a glowing crash × with "+100" ghost ring,
  pause dimmed HUD + eclipse, game-over with world visible; 390×844 title + play composed (tap CTA, launcher in
  thumb zone, hint wrapped); 1280×720 title CTA clear of the bloom and a live run surviving the resize. Console 0
  messages all session.
- Next: M4 hardening self-tests (reduced motion, resize storm, perf, console), commit, then final QA round 05.

## 23:09 — M4 hardening self-tests: all pass
- Reduced motion (`set-reduced-motion reduce`): run fully playable under it (scored 300 on one probe), `__debug.reduced`
  true, no flash/shake residue in the play frame, console 0 messages; preference restored to no-preference after.
- Keyboard: 3×ArrowLeft → aim angle −1.15 (wraps, does not clamp), ArrowUp → power 0.81, Space fires (probe flying,
  281 u/s under gravity). Pointer and keyboard paths both confirmed live.
- Resize storm mid-run: 390×844 → 1920×1080 → 1280×720 → 844×390 → 1000×1000 → 1920×1080 with no reload. State stayed
  `playing`, no NaN coords, aim preserved across the storm, fps 53 right after and 50 settled, frameMs 0.3.
- Console: 0 errors / 0 warnings across every test session. Perf: 50–61 fps headless SwiftShader; 0.3 ms frame CPU work
  leaves the whole 16.6 ms budget to the GPU, so integrated-graphics 60 fps is plausible by construction.
- No code changes needed from these tests; M4 gate met on self-tests.
- Next: final QA round 05 — playtester then art-director, foreground, one at a time.

## 23:20 — QA05 fix batch: all seven findings addressed, self-tests green
- Majors: the aim preview now predicts orbiting planets (`simulatePath` rotates each planet per sim step with incremental
  cos/sin) and draws the graze ring at the predicted closest-approach position; the planet a path dies on gets no "+100"
  promise (`__preview.hitJ` excluded from ring selection). Self-test: a held drag promised a planet crash at t0 and
  re-aimed to a sun crash at t+2 s as the planets moved; the release outcome matched the final preview (life lost, 0 pts).
- Minors: keyboard aim no longer ghosts after a respawn (`kbTouched` reset on crash/lost → `aim:null, prev:null`); attract
  wordmark gets a canvas top-band + single-layer `#title::before` scrim so crossing planets read as muted depth while the
  sun stays incandescent; `#hud` fadein fill-mode `both`→`backwards` so the pause dim (0.38) actually applies; sun crashes
  get their own hint ("burned · bend the arc around the flame"); phone hint lifted to `max(46px, safe-area+36)` (measured
  46 px clearance at 390×844).
- Eight self-test screenshots reviewed by eye: attract title legible, aim-hold shows the crash × with no payout ring on
  the crash target, pause dims the HUD, respawn shows no ghost aim line. Console 0 errors / 0 warnings at every
  checkpoint; 60 fps in attract.
- Next: positive-graze sweep (preview promise → real score), then art-director round 05 in the foreground.

## 23:40 — Graze-promise verification: final status, and one ghost chased down
- Verified end to end: crash promises honoured at release (life lost, 0 pts when no graze stood); graze scoring with
  orbiting planets (+300, reproduced across runs); the graze ring tracks moving planets over 1–2.4 s holds and
  re-predicts honestly the moment a third body transits the path; the crash-target planet never gets a ring.
- Not captured: a clean "release under a standing ring → exactly the promised graze". Every promising aim in the blind
  screen-point sweep sits in a multi-body transit zone — the promise flips within ~1.5–2.5 s as planets cross the path,
  and the release-instant preview (read ~0.3 s before the mouseup lands, CDP round-trips) under-promised one borderline
  graze twice because planets kept orbiting in that gap. Every mismatch seen in every sweep went outcome ≥ promise:
  never a ring that didn't pay. Structural cover: preview and flight share the h=1/240 integrator, the r*2.6 shell and
  per-step planet tracking, so a promise standing at the release frame materialises. Sweeps stopped here; the QA play
  sessions exercise rings and payouts organically.
- Chased a ghost: one sweep window showed two lives lost in one flight. Impossible in code (killProbe decrements once;
  the substep loop breaks on death; the dead state returns early). It was my test script — the "discard" mouseup launches
  a stray probe with the stale aim whenever the probe is ready, and stray crashes landed between evals. No game bug.
- Console 0 errors / 0 warnings at every checkpoint. Next: art-director round 06, foreground.

## 23:55 — QA round 06 (art-director): 4/5 first impression PASS; three ranked fixes applied and verified
- Report qa/06-art-director.md: first impression 4 of 5 (gate ≥4 met), no blockers, console clean. "Keep — do not
  regress" list recorded (palette, attract aliveness, aim curve, trail, chain feedback, game-over panel, pause dim,
  reduced motion, typography).
- Fix 1 aim readability: dot alpha floor 0.42 + far-half no longer shrinks; crash × arms ×1.5, heavier stroke, glow.
  Verified qa/shots/07-aim-hold.png — curve reads all the way to its payoff markers.
- Fix 2 crash blowout localized: removed the full-frame 0.3 flash; added fx.shock (expanding ring + radial pulse at the
  impact, ttl 0.75) on crash and escalate (flash softened to a 0.04 whisper). Verified 07-crash-b.png (chain moment,
  deep-navy corners, no wash) and 08-s3/s4.png (impact core + shockwave ring at the impact site, particles, spent dot,
  sun-cause hint; frame around intact).
- Fix 3 phone portrait: launcher anchor 58→44, right bleed 700→720, frame lifted 15px (sun 271→257, top band ~150px).
  Constraint reasoning kept: sun−launcher horizontal distance is fixed at 350·s, so fully centring the sun trades
  against the launcher's lower-left thumb anchor and round 04's portrait scale-up; the applied nudge is the safe subset.
  Verified 07-phone.png.
- Functional flag kept-and-justified: idle-return to attract fires from game-over (15 s) and fresh load only, not
  mid-run. Resetting a live run would punish the real player; the world stays alive mid-run (orbits, planets, AI demo in
  attract). Brief's "alive within 1 s" is met at load and after game over.
- Self-test incident worth remembering: a stale module graph in my long-lived browser page (old fx.js, new main.js)
  made every crash throw "fx.shock is not a function"; because the drain loop cleared events only after the loop, the
  same event re-processed forever with a frozen canvas. Hardened main.js: per-event try/catch, drop-and-continue.
  Fresh page load then ran the whole crash path with 0 console messages. Committed 1cdb314.
- Next: playtester round 07 in the foreground as the final confirmation gate (no blockers), then final summary.

## 00:00 — QA round 07 (playtester): 0 blockers, 1 major, 3 minors; all four fixed and self-verified
- Report qa/07-playtester.md: console clean, 61 fps. Major: the aim preview's graze ring could promise a payout the
  flight can never collect — ring drawn on a planet whose closest approach lands beyond the crash step
  (`{crashed:2, hitJ:0, gi:2}`), and the promise flipping over multi-second holds.
- Fix (major): world.js simulatePath now records crashStep; render.js gates the ring on
  `bestStep[gi] < (crashed ? crashStep : PREVIEW_STEPS)`, so a ring only appears where the graze is actually paid.
  Verified by sweep: every crashed≠0 sample had crashStep≥0; the only post-crash ring shown had giStep 298 < crashStep
  303 (a graze paid before the death) — the false-promise class is gone. REJECT (justified, not fixed): the promise
  still re-evaluates while a hold drags on seconds, because planets orbit; the preview is re-simulated every frame and
  a human releases within a frame of seeing the promise. That is honesty, not a bug; the harness's multi-second holds
  are not a play pattern.
- Fix (minor 1): enterGameover now refreshes the in-play HUD's BEST the moment the run ends (it stayed stale until
  reload). Verified: after an 800-point run the next run's HUD read `hudBest|best = 800|800`.
- Fix (minor 2): title scrim rebuilt as one multi-stop radial gradient (multi-layer DOM gradients do not paint, QA02)
  reaching zero well above the sun's top edge (37-45% of viewport height by geometry), plus text-shadows on h1/.tag/.cta.
  Verified qa/shots/09-title.png: wordmark and CTA crisp, sun incandescent below the text zone.
- Fix (minor 3): death/lost hints staggered 520 ms behind the impact (guarded `state==='playing' && !paused`) so the
  crash and any score pop read first. Measured with an in-page setInterval hint logger (CDP round-trips are 300-500 ms
  and cannot resolve a 520 ms stagger): lives dropped at t=3662 ms, hint switched at t=4200 ms — delta 538 ms.
- Harness lessons this round: my `strip()` runs `tr -d '\\"'`, so eval glob patterns must be quote-free; screenshot
  gates that fire probes can exhaust the run before the test (pause → mouseup → resume cancels a held aim for free);
  qa/shots/09-ring.png shows the aim frame mid-hold (preview honestly re-evaluated while I held ~1 s).
- Console 0 errors / 0 warnings in all four self-test runs. Next: playtester round 08, foreground, confirmation gate.

## 00:20 — QA round 08 (playtester): 1 major (promise vs flight), 3 minors; major fixed at the integrator level
- Report qa/08-playtester.md: 0 blockers, 1 major, 3 minors. Major: the preview promise re-rolls within ~0.5-1 s of
  holding and disagreed with the flight at release (ring promised, payout never arrived; × said planet 0 but the
  flight burned on the sun; a 1 s hold flipped crash→chained flight). Ring-beyond-crash subclass stayed fixed.
- Root cause, two coupling offsets: live flight jumped planet angles once per frame and then froze them across the
  substeps, while simulatePath interleaves rotation per h substep; and release lands ≤1 frame after the last preview
  draw, so flight step 0 saw a world the preview never simulated. Chaotic gravity amplifies both.
- Fix: stepRun now advances planet angles one substep at a time inside the flight loop — same interleave, formula-
  identical accel as simulatePath. drawAim snapshots angles + aim per frame; onUp restores the snapshot and flies the
  DRAWN promise when the aim hasn't moved since the draw. Residual: after a mid-frame death the next frame's full-dt
  updatePlanets overshoots ≤(SUB−s)·h of orbit, subpixel.
- Self-test /tmp/qa08.sh reads __lastPromise AFTER mouseup (the exact drawn frame; drawAim early-returns once the aim
  is released): 6/6 aims MATCH cause + planet index, crash timing within 11-35 ms of crashStep/240; the two crashed:0
  aims were lost at the 30 s cap = MATCH-LATE (the drawn 4.5 s horizon stayed true). Console 0 errors / 0 warnings.
- Minors fixed: pause CTA now "press P or Esc to resume" (Esc also pauses); a tap while the probe is not ready gets
  "wait for the next probe" instead of silence. REJECT: attract planets crossing the tag/CTA band — the canvas top-band
  scrim (rounds 03-04) mutes them as depth behind the wordmark by design, and the art director rated 4/5 with it in.
- Next: playtester round 09 in the foreground as the confirmation gate, then the final JOURNAL summary.

## 00:30 — QA round 09 (playtester): SHIP — 0 blockers, 0 majors, 4 minors; two fixed, one disproven, one rejected
- Report qa/09-playtester.md: SHIP. Gate met (this report + art-director 4/5 in round 06). 61 fps software-rendered,
  console clean at load/mid-play/gameover/retry/three resizes/62 s idle.
- Minor 3 FIXED: reflex Space/Enter mid-run fired at the default keyboard aim and cost a life. onKey now fires only
  once the player has aimed by keyboard (kbTouched); before that it shows "arrows aim · space fires". Self-test:
  Space mid-run with no arrows -> probe stays ready + hint; ArrowUp+Space -> flying. Keyboard flow intact.
- Minor 4 DISPROVEN: two zero-length taps at (100,100) mid-run -> hint "press, drag, then release" at opacity 0.85
  on both. The cancel paths have carried hints since QA07; "silence" was most likely sampled outside the 1.8 s
  window or on a stale build. No change made.
- Minor 1 FIXED after four carries: the CTA line sat in the title scrim's fade zone, so attract planets crossing it
  read as collisions with the type (09-t5). Added #title::after — a tight local ellipse (top 25%, height 12%, single
  radial layer, peak alpha 0.55) behind just that line; its fade ends at 37% vh, well above the sun's top edge. A
  planet behind the line now renders at ~32% luminance = depth, not collision. No banding in two attract frames;
  computed style confirms the single layer paints.
- Minor 2 REJECTED (unshown +100 graze on one release): mechanism is the preview horizon, not divergence — the
  preview draws 4.5 s (1080 steps) while flight runs to 30 s; a graze past 4.5 s is invisible but real. Round 08
  made preview and flight share one integrator and interleave (6/6 fidelity, crash timing within 35 ms of the
  predicted step); round 09 confirmed the harmful direction is gone. The residual pays BONUS points (favorable
  direction; the curve fades and reads as "continues"). Extending the horizon to 30 s would cost 7x sim per aim
  frame and draw an unreadable curve.
- Next: art-director round 10 to confirm the attract scrim change holds the first impression; then final summary.

## 00:20 — QA round 10 (art-director): PASS, first impression 4/5 — gate confirmed, no regressions
- Report qa/10-art-director.md: cohesion 5, motion 4, feel 4, finish 4, originality 4; first impression 4/5. The
  attract scrim reads "neutral-to-positive" — no regression from the round-09 fix. Protect: sun incandescence +
  anamorphic streak, scrim subtlety, aim promise markers, pause dimming world+HUD, crash settling to clean navy,
  zero console messages.
- Top 3: (1) attract should show the chain/score payoff so a scroller sees the fantasy before clicking;
  (2) portrait — sun sits right of optical centre (x≈260/390) with ~90px of dead sky above the wordmark;
  (3) shape the attract graze flash like the in-play one (teal ghost ring + compact spark).

## 00:33 — QA10 polish: attract shows the fantasy, portrait recomposed, stale hint timer fixed
- Top 1+3 in one change: the attract AI now holds its aim for the last 0.55s of the wait (`demoAim` in main.js);
  `currentAim()` returns it in attract and `drawAim` (never state-gated) draws the dotted promise + ghost graze
  ring. Payoff too: attract-only muted "+N ×M" popups (alpha 0.55-0.72, size 15), gold shock on hot chains, small
  CLOSE popup. The loop now sells the game before the click.
- Top 2: portrait rescale in render.js — content window 640→760, right bleed 720→900, launcher margin 44→40.
  Geometry first: sun-launcher screen separation is 350*s, so centre-ing the sun alone pushes the launcher
  off-screen; only a smaller scale moves the sun inboard while orbits still fit. At 390×844 the sun goes 66%→56%
  of width, launcher stays in the thumb zone, widest orbits still bleed off the right edge; 430×932 → 55%,
  768×1024 → 51%. Plus a ≤480px `#title` padding trim (9vh/54px → 4.5vh/26px) killing the dead sky; the CTA stays
  inside its ::after ellipse (12-phone-title.png reads composed).
- Self-test found a real bug the agents never saw: a 'lost' hint timer armed during attract could fire after
  startGame and overwrite the opening "drag to aim" hint (12-phone-play.png showed "LOST TO SPACE" at t≈1s of a
  fresh run). Fixed with a `uiGen` generation counter; crash/lost deferred hints verify their generation. Also
  added `window.__slow` debug slow-mo (same family as __lastPromise/__lastDeath) and `dbg.pops` so the 0.55s hold
  window can be caught against ~1s SwiftShader screenshot latency.
- One self-inflicted break caught in the same pass: two `const gen` declarations share one switch block scope —
  a parse error that killed main.js on the first qa11 run (console error, dead page). Renamed to `genLost`; re-run
  green. Lesson logged: switch cases are one block.
- Verification /tmp/qa11.sh + /tmp/qa12.sh: aim-hold caught in both orientations (13-aim, 14-aim-land — dotted arc,
  ghost graze ring and a "+100" popup in one frame), payoff popups caught (13-pop, 14-pop-land), portrait play hint
  = "drag to aim · release to fly", console 0 errors / 0 warnings in every run.
- Next: final summary and commit; no further QA rounds required (round 10 had no blockers, gate met).

## 00:35 — Final summary
- PERIHELION ships in `app/`: index.html + js/{main,render,fx,ai,audio}.js + css/ui.css, Canvas 2D with
  pre-rendered sprites and 'lighter' compositing; three.js vendored and unused (brief says leave it). Self-contained:
  no network, no web fonts, system type only.
- The piece: drag-aim from the launcher, release to fly a gravity-assisted probe; graze planets (r*2.6 shell) to
  chain score multipliers; three probes a run; attract mode is an AI-planned demo that now shows its aim promise and
  muted payoff; keyboard/touch/mouse input, pause, gameover/retry, mute toggle after first gesture, localStorage best,
  prefers-reduced-motion honored.
- Ten QA rounds (playtester 01/03/05/07/09, art-director 02/04/06/08/10). Final playtester: SHIP, 0 blockers,
  0 majors. Final art-director: first impression 4/5, no regressions. Gate met at round 10; rounds after that were
  polish only, driven by the art-director's top three and by my own self-test shots.
- Every minor across ten rounds was fixed or rejected with a reason recorded above; zero console messages in every
  self-test run of the final build. Finished at 00:36 CET against a 01:47:34 CET deadline.

## 00:50 — Post-summary hardening: round 11 (playtester, confirmation) SHIP; one minor fixed
- The shipped build changed after round 10 (QA10 polish, hint-leak fix), so one confirmation playtest ran on it.
  Report qa/11-playtester.md: SHIP, 0 blockers, 0 majors. Attract held aim + muted popups seen by fresh eyes;
  mouse and keyboard runs both score and retry; opening hint confirmed "drag to aim · release to fly" from the DOM;
  pause/mute/phone/tablet/wide ok; 32 s idle intact; 61 fps; console 0/0 across two loads.
- Minor 1 FIXED: the sun's corona sat behind the game-over "SCORE" label. `.scorelabel` now carries the same local
  text-shadow as `.tag`/`.cta` — legible on the bloom without a new scrim layer over the aftermath (16-gameover.png).
- Minor 2: observation only (mid-run death hints are by design); no action.
- Self-smoke of the same build before the round (/tmp/qa13.sh): full loop start → 3 probes → gameover → retry →
  pause/resume → mute/unmute → mid-run resize, console 0/0 (15-gameover.png, 15-retry.png).
- Next: final art-director pass on the shipped build, then close.

## 00:43 — QA round 12 (art-director, closing): 4/5, no regressions, three polish items
Round 12 confirms the gate: first impression 4/5, cohesion 5, zero regressions vs round 10's protect
list, console clean across every screen and size. Nothing functionally broken. Its top 3 are polish,
not features, so I take all three if they fit: (1) fade thin world lines (probe trails, attract aim
markers, popups, the frozen RM trail) as they enter the top ~25% so nothing scratches the wordmark;
(2) schedule the first attract demo shot as a guaranteed graze so ring + "+100" popup land inside the
first ~10 s of every load; (3) micro-scrim plate behind the game-over SCORE label+value (the QA11
text-shadow helped but the label still rides the sun bloom). Fix order 3→1→2 (CSS first, then render
fade, then AI guarantee), self-test each, then final commit.
