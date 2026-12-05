# Playtest 03 – M3 depth and juice + fixes from rounds 01/02
Verdict: FIX  (no blockers, 1 major carried over unfixed)

## Blockers
- none. 0 console errors and 0 warnings for the entire session (checked after load, after two full runs, after three resizes and after 65 s idle in attract). No crash, no stuck state, no NaN in `__debug`.

## Major
1. **Phone still says "CLICK OR PRESS SPACE"** (title and game-over CTA) – reported as major 4 in round 01 and still unchanged. Repro: `resize 390 844`, look at the title – qa/shots/12-phone-title.png. Tapping does work (pointer events), the copy does not. One word fixes it ("TAP OR CLICK").

## Minor
2. The "DRAG TO AIM · RELEASE TO FLY" hint stays on screen while paused, over the PAUSED overlay – qa/shots/07-pause.png.
3. Keyboard aiming can only point upward: `kbAim.angle` is clamped to [-PI, -0.05] (main.js:397), so arrows can never aim down/left-down. Mouse aiming has no such limit, so the two input methods disagree.
4. On the attract screen planets drift across the title and subtitle ("…CHAIN THE FL|BYS" with a red planet behind it after 65 s) – qa/shots/11-idle65.png. The scrim keeps it readable, but it looks accidental.
5. Phone portrait still wastes ~200 px: the system sits in the upper two thirds, dead space below the launcher (10-phone-play.png, 12-phone-title.png).
6. The predicted-crash "×" marker sits right under the "+100" graze label on the small screen and can collide with it (10-phone-play.png).
7. The clicked mute button keeps a bright focus ring for the rest of the session (08, 09, 10) – harmless, but it reads as "selected".

## What a first-time user experiences in the first 10 seconds
The title screen is alive immediately: orbiting planets, a glowing sun and an AI probe already flying a visible trail, with one clear CTA. Starting is instant and the drag-to-aim preview is the best thing in the build – it is the real integrator, it highlights the planet you would graze with a "+100" label and puts an "×" where you would crash, so the first shot teaches the rule instead of punishing it. Losing a probe now says what happened ("CRASHED · PASS BESIDE A PLANET, NOT THROUGH" / "lost to space · stay in the system") and dims a life dot, which was the biggest hole in round 01.

## Frames per second (software rendering): 61
61 fps over 2 s at 1280x720 in play; `__debug.fps` 60 at 1920x1080 and 390x844, `frameMs` 0.1-0.4. No degradation after 65 s idle.

## Tried and worked
Space, Enter-free click and tap all start a run · drag aim with live physics preview, power scales with drag distance (1.00 at 345 px), short drags are refused with "drag further, then release" · bare clicks never spend a probe ("press, drag, then release"), including 6 rapid clicks over the HUD, the canvas and the mute button · arrow-key aiming shows the same preview and Space fires, with a one-off "arrows aim · space fires" hint · P and Escape both pause and resume, and a drag during pause cannot launch · mute button and M toggle mute, update `aria-pressed`, and do not fire a probe · scoring, chain and multiplier update (300 at x2, 100 at x1) · best score written to localStorage and shown on the title and HUD · game over is labelled (SCORE / 300 / BEST 300) over a scrim and click or Space flies again with lives reset to 3 · resize mid-run to 1920x1080, 390x844 and back re-renders crisply, no blur or cut-off · 65 s idle in attract stays alive with no effect pile-up and no gameplay UI leak.

## Could not test
Real touch input (session not opened with `--mobile`; pointer-event path verified by mouse only) · audio output (headless, no audible check; code paths and the mute toggle behave) · a 3-chain run (I reached chain 1 in player play; the attract AI chains) · `prefers-reduced-motion` (not emulated this round).