# Playtest 09 – post-round-08 re-test
Verdict: SHIP  (blockers: 0, majors: 0, minors: 4)

## Blockers
- none. Console 0 errors / 0 warnings at load, mid-play, game over, retry, all three resizes, and 62 s idle. Full loop played: title → run → three crashes → RUN OVER (score 600, BEST updated live to 600) → Space retry → reload. Pause (P and Escape), mute (M, toggles back), restart (Space) all recover. Outside clicks at (100,100) and ArrowLeft/W/A/S/D mid-run change nothing.

## Major
- none observed this round. The round-08 preview-instability family was re-tested directly and did not reproduce; see minor 2.

## Minor
1. Attract bodies still cross the text band: 09-t5.png has a teal planet sitting on "CLICK OR PRESS SPACE" and a purple ghost at the tagline's right end; at 62 s idle (09-idle60.png) only faint smudges remain above the tag. Text stays legible (shadows hold). Carried from 05/07/08.
2. Aim-preview vs flight divergence persists, but only in the favorable direction this round. Held at (700,300) twice: the ×-on-sun promise was stable across a 1 s hold (09-hold2a vs 09-hold2b identical arc and ×), and both releases burned as promised. But release 1 also paid a +100 graze the held preview never showed (09-hold.png has no ring on the path; 09-after-release.png reads score 100). Round 08's harmful direction (a promised ring paying nothing, × re-rolling within a second) did not reproduce in 3 samples. Cheapest permanent close: make the preview sim and the flight sim share one integrator.
3. Space/Enter mid-run fires a blind shot at the default keyboard aim (main.js:437), so a reflex Space press costs a life with no warning; the keyboard hint only appears after an arrow key (main.js:442-447). The path itself works — three blind Enter shots chained grazes into 600 — it is just easy to trip into.
4. Zero-length taps still cancel silently (2 taps at (100,100): no shot, no nudge, no hint). Carried from 07/08.

## What a first-time user experiences in the first 10 seconds
The title is alive on load: orbiting planets and a demo probe slingshotting the sun within 5 s, with an unmissable "CLICK OR PRESS SPACE". Starting is instant and the HUD is clean ("DRAG TO AIM · RELEASE TO FLY", lives, multiplier, best). A first drag draws the real arc with a crash × or graze ring, and releases generally pay what was shown — occasionally with an unshown bonus graze on a shot that was supposed to die.

## Frames per second (software rendering): 61
61 fps over 2 s at 1280×720 mid-run; __debug.fps 60, frameMs 0.1-0.2 at load, mid-play, game over and 62 s idle. Same as rounds 07/08; 390×844 and 1920×1080 layouts show no cut-off, overlap or blur (phone CTA reads "TAP — FLY AGAIN").

## Could not test
Real touch input; audible audio (headless); canvas sharpness at devicePixelRatio > 1 (headless reports dpr 1); whether a promised "+100" ring ever pays (no such sample this round); pause-copy vs Escape wording (not re-tested); multi-escalation chains beyond the 600-point run.