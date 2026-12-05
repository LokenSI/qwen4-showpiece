# Art direction 07 – confirming pass on the round-06 fixes

Verdict: PASS – all three round-06 items landed, nothing on the protect list was lost, console clean. 0 blockers, 0 majors.

## What I saw
- Cold open at 0.4 / 1.0 / 3.0 s, no input (07a-cold-t0/t1s/t3s): navy poster, glowing wordmark, un-veiled
  incandescent star, ghost comet weaving a beaded tangent-continuous trail, mint collect rings only. Strongest first
  frame of the project.
- Attract dwell 32 s + a 231-frame ring log (07-attract-d15/d30): 0 gold rings, 0 soft breath rings outside a real run.
- Desktop play, 12 frames (07-play-dive0-7, rise1/3/5/7, 07-phone-play): no mud, no stacked tree-rings — round-06 #1
  genuinely fixed. But 4 of 12 show ONE cool grey-white breath annulus that resolves into a bubble rim with a dark
  moat (dive3 r≈195, dive7 r≈190, rise3 r≈270, rise7 r≈265): warm white at low alpha over navy desaturates to grey,
  so it reads as drawn geometry and is the only off-family colour in the system.
- Pause un-veiled, star incandescent behind PAUSED (07-pause-play) — round-06 #2 landed. Over posters have no life
  dots and no HUD score, hint clear of mute (07-over-desktop, 07-phone-over).
- Phone 390x844 (07-phone-attract/play/over): attract and play composed; over shrank from ~210 px to a ~150-250 px
  navy island between corona and score row — round-06 #3 improved but still the only un-composed poster.
- OVERDRIVE one gold family — corona, trail, x2, banner, boundary arcs; breath muted (07-od-0/1/2). Reduced motion:
  static pulse, 60 fps (07-reduced-attract/play). Mute flips icon + label (07-muted). Console 0 errors / 0 warnings
  after reload across every state; fps 60 / frameMs ~16.7 in all shots.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 4 – gate met; first 3 s are the cleanest yet. Held from 5: the namesake pulse is invisible on the
  attract poster (breath gated to playing; corona/halo breathing too subtle at a glance) and the hook type is small.
- Cohesion: 4 – one navy/cyan/gold system everywhere; the grey breath annulus is the single off-family note.
- Motion: 4 – eased comet, no rim crease, 60 fps; the breath rim is the one motion reading as drawn geometry.
- Feel: 4 – collect, combo, OD, restart, mute all read. Hit flash window still uncaptured (screenshot cadence, as in
  round 06); hit gate checked in code: one life per hit, ~1.6 s invuln.
- Finish: 4 (up from 3) – clean console, un-veiled pause, no leftover HUD furniture. Residual: breath rim, phone
  island, world sprites touching poster type (shard at the S in 07a-cold-t3s/07-reduced-attract, in the spark cluster
  in 07-attract-d30, between SCORE and hint in 07-over-desktop).
- Originality: 5 – beaded comet over a beating star, one-button dive: ownable, nothing template-shaped.

## Top 3 changes with the most impact, in order
1. Soften the breath band so it never reads as a rim on the play screen: widen it (~0.028+0.05k → ~0.06+0.09k), cut
   peak alpha ~40%, start the fade-in later (rn 0.5→0.64 becomes ~0.62→0.8), tint cyan-white not warm white.
2. Make the star visibly beat on the attract poster: raise the halo/corona pulse amplitude (haloR 2.3+0.3*pulse plus
   gradient alpha) so a scroller sees the pulse in the first 3 s — keep breath gated to playing.
3. Close the phone poster islands: pull the score row up (or seat the star lower) on #over and shrink the ~225 px
   attract void between star and subtitle, so each column reads as one rhythm.

## Things to protect (what already works and must not be lost)
- Ghost comet + tangent-continuous beaded trail (07a-cold-t1s, 07-phone-attract, 07-hit).
- Un-veiled incandescent star on every poster; no global scrim may return (07a-cold-t3s, 07-pause-play,
  07-over-desktop, 07-phone-over, 07-reduced-attract).
- Attract ring discipline: no gold and no soft breath outside a real run (231-frame log, 0/0).
- Gold OVERDRIVE as one family with breath muted (07-od-0/1/2); localised hit impact; hidden HUD score on over.
- Phone hint clear of the mute button; reduced-motion static pulse at 60 fps; console 0/0.
- Watch, not a regression: trail goes sparse-dotted at high rim speed (07a-cold-t3s, 07-od-2).