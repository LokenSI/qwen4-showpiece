# Playtest 01 – M1 core slice (PERIHELION)
Verdict: FIX  (no blockers, 4 majors)

## Blockers
- none. 0 console errors / 0 warnings for the whole session (checked after load, after a full run, after resize, after 62 s idle). No stuck state, no crash, no NaN in `__debug`.

## Major
1. **Overlay text is crossed by the sun and planets – no scrim anywhere.** Pause a run (`P`): "PRESS P TO RESUME" sits at y≈404 and the teal planet covers "RE|SUME" – qa/shots/07-paused.png. Title screen: planets drift through "CHAIN THE FLYBYS" and "CLICK OR PRESS SPACE" – 01-t0.png, 02-t5.png. Game over: a planet lands on the CTA – 11-gameover-score.png. Needs a dim/blur backdrop or a layout that keeps text off the sun.
2. **Final score is barely readable and unlabelled.** `.finalscore` (#ffd76a, up to 5.2rem) is centred at x 611-668 / y 292-404, i.e. straight over the sun's core. With score 0 the screen reads "RUN OVER / BEST 0" plus a mysterious yellow ring – qa/shots/06-gameover.png. With 1100 the sun's white core washes out the middle digits – 11-gameover-score.png. Nothing says the number is your score.
3. **Losing a probe has almost no feedback and never explains itself.** I fired 5 probes; 4 died for 0 points. The only signals were a faint particle burst far from the cursor and one HUD dot dimming. `audio.lost()` is an empty stub (app/js/audio.js:36) and there is no word distinguishing "crashed" from "lost to space", so a new player cannot tell what they did wrong.
4. **Phone says "CLICK OR PRESS SPACE".** At 390x844 the title CTA asks for a key a phone does not have (12-phone-attract.png). Tapping works (pointer events), the copy does not.

## Minor
5. Game-over CTA promises "BACK TO THE SYSTEM" but one press starts a fresh run instantly (verified: gameover → `playing`, lives 3).
6. One click anywhere launches a probe, including over the HUD and next to the mute button: 8 stray clicks (20,20), (1260,700) and 6 rapid clicks at centre spent a probe. `aim.tooShort` only guards drags, not clicks.
7. Keyboard aiming (arrows + Space) works but is never mentioned; the only hint is "DRAG TO AIM · RELEASE TO FLY".
8. Mute button and `M` are on screen but every audio function is an empty stub – the control implies sound that does not exist (expected at M1, still confusing).
9. Scoring shell is tight: `scoreR = r*2.6` vs crash at `r+5` (world.js:139-158) ≈ 14-26 px band on the smallest planet at 1280x720. I scored on 1 of 5 aimed shots. A faint ring around each planet would show the target area.
10. The launcher station ring stays on screen during pause and game over (06, 07, 11) – a gameplay element on non-gameplay screens.
11. Phone portrait wastes ~250 px: the system is letterboxed into a small square with dead space below (13-phone-play.png).

## What a first-time user experiences in the first 10 seconds
A beautiful, clearly-alive title screen: orbiting planets, a glowing sun and a demo probe already flying, with an obvious "CLICK OR PRESS SPACE". Starting is instant and the drag-to-aim preview is genuinely satisfying and readable. The trouble starts after the first launch: four of my five probes died with no score and no explanation of why, and the game-over screen hides the score behind the sun.

## Frames per second (software rendering): 60
61 fps measured over 2 s at 1280x720 in attract; `__debug.fps` 60 at 1920x1080 and 390x844. No degradation after 62 s idle in attract (no effect pile-up, no gameplay UI leakage).

## Tried and worked
Space and click both start a run · drag aim with live curved trajectory preview, power scales with distance (0.71 @220px, 0.96 @350px) · arrow-key aiming + Space to fire · scoring/chain/multiplier and HUD all update (reached 1100) · best score written to localStorage and survived a reload (BEST 1100 on the title) · P pauses and resumes · M and the mute button toggle mute without firing a probe · 6 rapid clicks and clicks over the HUD cause no errors or double-fires · 390x844, 1280x720 and 1920x1080 all lay out cleanly, resize mid-run did not blur or break the canvas · `prefers-reduced-motion` detected (`__debug.reduced` true) and attract still animates · game over auto-returns to attract after 15 s (main.js:202, read not observed).

## Could not test
Real touch input (session was not opened with `--mobile`; verified pointer-event code path only) · the 15 s auto-return from game over observed live · audio (all stubs) · the "escalate" event (needs 6 chained planets).