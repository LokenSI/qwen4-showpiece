# Playtest 07 – M4 final confirmation
Verdict: FIX  (blockers: 0, majors: 1, minors: 3)

## Blockers
- none. Console: 0 errors / 0 warnings at load, mid-play, game over, restart, all resizes, reduced-motion and after 62 s idle (checked with `console` at four points). No crash, no stuck state; pause/mute/restart/retry all recover.

## Major
1. **Aim-preview prediction diverges from the actual flight; the verdict flips during multi-second holds and can disagree with the outcome at release.** Repro: hold a drag at one fixed point. Sweep at (476,320) 1280×720: `__preview` = {gi:3, crashed:0} ("graze, safe"); ~5 s later, same aim, {crashed:2, hitJ:0, gi:-1} ("crash on planet 0, no graze"). Releasing on the second: the flight actually chained 3 grazes (+300) *and* died on the promised planet (qa/shots/07-08-graze.png; score 300, lives 2→1, hint "CRASHED · PASS BESIDE A PLANET"). A release on the first promise would have been punished as "safe". Counter-evidence that quick play is fine: release-time promise {crashed:1} matched the sun death (07-06, "BURNED" hint), and a ~1 s hold promising {gi:0} paid +100/chain/mult 2. So the ring no longer sits on the hit planet and tracks predicted positions (round-05 majors partly fixed), but over any hold longer than ~2 s the promise is not stable, and on crowded paths the release-time promise missed 3 grazes the sim said were impossible. Same family, milder: at endpoint (608,525) the preview showed a graze ring for planet 2 while the path died on planet 0 first ({crashed:2, hitJ:0, gi:2}) — a payout ring beyond the crash point.

## Minor
1. HUD "BEST" is stale after a new best: run scored 400, game-over panel read BEST 400, but the in-play HUD still showed "BEST 0" on the next run (07-09-gameover.png shows the fresh run, 07-11/07-12 too) while `__debug.best`=400. Only a reload refreshes it, as far as I saw.
2. Attract planets still drift across the title text: 62 s idle shot 07-14-idle62.png has a red planet smudge on the subtitle line and a purple ghost by the title. Carried from round 05 minor #2.
3. A shot that chains grazes and then crashes pays and loses a life in the same moment (07-08: +300 and a dimmed dot together); the score pop and the death hint compete for the same glance. Legible, but the two signals deserve different timing.

## What a first-time user experiences in the first 10 seconds
The title is alive immediately — orbiting planets, a demo probe that chains flybys and scores within 5 s (07-02/07-03), honest CTA, and a click or Space starts a run instantly with a clean HUD and a "DRAG TO AIM · RELEASE TO FLY" hint. Aiming draws the real trajectory with a crash × and a graze ring that now tracks where planets will be, and a quick aim-and-release pays exactly as promised; only players who hold the aim for several seconds will see the promise flip under them.

## Frames per second (software rendering): 61
61 fps over 2 s in attract after 62 s idle; `__debug.fps` 60, frameMs 0.1–0.4 during play and at 390×844. No degradation idle or across resizes.

## What works well
- Attract mode: self-playing demo chains multipliers within seconds; 62 s idle stays clean, no effect pile-up.
- Death feedback is specific: sun deaths say "BURNED · BEND THE ARC AROUND THE FLAME", planet deaths "CRASHED · PASS BESIDE A PLANET, NOT THROUGH" (round-05 minor #4 fixed); life dots dim per probe.
- Game over panel reads clearly (RUN OVER / SCORE / BEST / retry CTA) over a dimmed system; click or Space flies again; best persists in localStorage.
- Keyboard-only play is complete: Space starts/retries, arrows aim, Space fires (a keyboard shot scored a graze), P pauses/resumes, M mutes with state confirmed via `__debug`.
- Sizes compose without clipping at 390×844, 1280×720, 1920×1080; reduced motion is detected (`__debug.reduced` true under emulation) and fx paths honor it in code.

## Could not test
Real touch input · audible audio (headless) · whether the stale HUD best ever refreshes without reload · multi-escalation runs (chain stayed ≤1 in play) · reduced-motion over time (single frame only).