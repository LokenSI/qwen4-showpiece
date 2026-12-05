# Playtest 08 – post-fix-batch confirmation
Verdict: FIX  (blockers: 0, majors: 1, minors: 3)

## Blockers
- none. Console 0 errors / 0 warnings at load, mid-play, game over, retry, all three resizes, and after 62 s idle. No crash, no stuck state; pause (P and Escape), mute (M, aria-pressed flips), retry (Space/click) all recover. Six rapid zero-length taps at the launcher fired nothing and left state sane.

## Major
1. **The aim preview's promise is still not trustworthy on the timescale a player holds an aim, and at release it can disagree with the flight.** Round 07's ring-beyond-crash sub-class is structurally fixed (render.js:353-358 skips any planet with bestStep >= crashStep, and skips hitJ; my 15 sampled aims never showed giStep >= crashStep, and one crashed sample had a legit ring at giStep 274 < crashStep 359). But three live disagreements remain: (a) hold at (700,300) 1280×720 — release-time promise {crashed:2, hitJ:0} ("× on planet 0"), actual death BURNED on the sun (qa/shots/08-07-after.png); (b) qa/shots/08-06-hold.png shows a pulsing "+100" graze ring on the blue planet together with × on the sun; 0.4 s later the same aim promises gi:-1, and releasing there scores 0 and burns — the +100 promise never paid; (c) a 24-direction fan gave {crashed:0, gi:4, giStep:482} at one endpoint, and ~1 s later the same endpoint promised {crashed:2, hitJ:4, gi:-1}; releasing on the latter paid 3 grazes (+300, qa/shots/08-09-scored.png) that the release-time preview called impossible. So the preview sim and the flight sim diverge near gravity wells, and orbit motion re-rolls the verdict within ~0.5-1 s of a hold — long enough that a player lining up a shot will watch the × / ring move and get an outcome the last preview did not show.

## Minor
1. Attract planets still drift through the tag/CTA band: 08-02-t2.png has a teal planet on "CLICK OR PRESS SPACE" and a purple ghost at the tag's right end; 08-03-t5.png puts two planets on the CTA line; at 62 s idle (08-14-idle62.png) only faint smudges remain above the tag. Text stays legible (shadows work), carried from 05/07.
2. Pause copy says "press P to resume" but Escape also pauses (main.js:416); pausing with Escape shows instructions naming the other key. P works either way, so low impact.
3. A tap with no drag is silently ignored (6 fast taps: no shot, no hint, no nudge). Correct as a cancel, but a first-timer poking the ring gets zero feedback.

## Round-07 findings, re-tested in play
- Ring beyond crash point: FIXED for that class (gate verified in code and in 15 samples); the wider promise-instability above is the same family and remains.
- Stale HUD BEST: FIXED. After a 900-point game over the live HUD read "BEST 900" immediately, and after Space-retry hudBest 900 = __debug.best (08-11-retry.png).
- Title scrim: IMPROVED, wordmark/tag/CTA crisp at 0/2/5/62 s; planets still cross the lower text band (minor 1).
- Hint stagger: FIXED, measured independently: lives dropped at t=52442 ms, hint switched at t=52987 ms (delta 545 ms) via an in-page 60 ms logger.

## What a first-time user experiences in the first 10 seconds
The title is alive on load (orbiting planets, a demo probe slingshotting the sun within 5 s) and a click or Space starts a run instantly into a clean HUD with "DRAG TO AIM · RELEASE TO FLY". Dragging draws the real arc with a crash × or a graze ring, and quick aim-and-release generally pays what was shown — but hold the aim for more than about a second and the promise re-rolls under you, and at least one release collected no payout from a visible "+100" ring.

## Frames per second (software rendering): 61
61 fps over 2 s at 390×844 and at 1280×720 mid-run; __debug.fps 60, frameMs 0.1-0.2 everywhere including 62 s idle and 1920×1080.

## Could not test
Real touch input · audible audio (headless) · reduced motion over time · multi-escalation runs · whether a quick release on a "+100" ring ever pays (only the counter-example observed).