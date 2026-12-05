# Playtest 05 – M4 hardening, final round
Verdict: FIX  (no blockers; 2 majors, both in the aim-preview feedback)

## Blockers
- none. Console: 0 errors, 0 warnings at load, mid-play, after resizes and after 62 s idle (checked with `console` three times). No crash, no stuck state; pause/restart/mute all recover.

## Major
1. **Preview promises "+100" on planets the path crashes into.** The graze ring + "+100" label is drawn for the first planet within 2.6×r of the path (render.js:341-366), with no check that the path *dies* on it (world.js:283 records minD before the hit check at 284-289). Every predicted planet crash therefore shows a payout ring and a red crash × on the same planet at once. Steps: drag-aim into a planet – qa/shots/05-04-aiming.png (yellow), 05-07-preview-at-release.png (blue: "+100" above, × on top). Actual outcome of that shot: died, score unchanged. The teaching tool promises reward and death simultaneously.
2. **Preview targets are static but planets orbit at arcade speed, so the promise decays in 1-2 s.** Planets drift ~60-100 px/s (measured across 05-03→05-04) while `simulatePath` holds them still; the graze window is only ~2.6r ≈ 45 px. A held drag (3 s) plus 1-2 s flight puts arrival well outside the promised window. Evidence: 05-04 preview (crash ×/+100 on yellow planet) vs 05-05 flight (died at sun, score 0); 05-07 held 3 s, preview × on blue planet, actual death elsewhere, no score. Preview-guided shots diverged from their promise every time I tested.

## Minor
1. After a keyboard fire, the last keyboard aim (dotted path + crash ×) is restored on the respawned probe with zero input – looks like the game is predicting a shot you never made – 05-11-stale-preview.png, 05-10-phone-play.png. Mouse-fire respawns show no preview, so the two paths disagree.
2. Attract planets still drift across the title/subtitle text (05-16-idle65.png: red planet over "GRAVITY SURFING · CHAIN…", purple over "FLYBYS"); carried from round 03 #4.
3. Pause overlay keeps the HUD (score, ×mult, life dots, BEST) full-bright over the eclipse scrim – 05-09-paused.png; carried from round 04.
4. Sun crashes show the planet hint "CRASHED · PASS BESIDE A PLANET, NOT THROUGH" (05-05, 05-06 trails end at the sun rim); slightly off for the most common death.
5. Phone portrait: the crash hint wraps to two dim lines hugging the bottom edge (05-10); legible but cramped.

## What a first-time user experiences in the first 10 seconds
The title is alive at once – orbiting planets, incandescent sun, a self-flying probe with a trail – and the CTA is honest per device ("CLICK OR PRESS SPACE" desktop, "TAP TO BEGIN" phone, round 03 major fixed). Starting is instant and drag-aim shows a real trajectory preview, which is still the best thing here; but the preview sometimes says "+100" and "you crash" about the same planet, and its planet targets move out from under the promise before the probe arrives, so the first guided shot tends to end in a confusing loss.

## Frames per second (software rendering): 61
61 fps over 2 s at 1280×720 after 62 s idle; `__debug.fps` 60 during play at 1280×720 and 390×844, frameMs 0.2. No degradation idle.

## Verified working this round
Click/tap/Space start from title and from game over; lives reset to 3 on restart · rapid clicks never spend a probe · drag preview with power scaling, short drags refused · P pauses/resumes with dimmed world, drag during pause inert · M and the button toggle mute, `aria-pressed` updates · arrows aim, Space fires · game over reads SCORE/BEST over a faint system, click or Space flies again · 390×844, 1024×640, 1920×1080, 1280×720 all compose without clipping · `prefers-reduced-motion` detected (`__debug.reduced` true) · 62 s idle attract clean.

## Could not test
Real touch input (mouse/synthetic pointer events only) · audible audio (headless) · multi-chain runs (player chain stayed 1) · keyboard aim-down clamp (round 03 #3, not re-checked) · reduced-motion behavior over time (single frame only).