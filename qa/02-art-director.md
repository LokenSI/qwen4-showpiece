# Art direction 02 – M2 look and feel

## Verdict
A disciplined, cohesive system let down by two things: a title screen with no luminance, and an aim preview that
renders the game's whole premise as a straight dotted ruler. The in-game view (04/17) is genuinely attractive;
the first thing a scroller sees is not.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression (first 3 seconds, no input): **2** – The star, the hero, is a muddy brown smudge sitting directly
  behind the wordmark, so "PERIHELION" reads as white text on a near-black box. Attract popups ("CLOSE +200 / +100")
  land on the "PER" and collide with the type. Nothing in frame has value contrast.
- Cohesion: **4** – One palette held throughout (#070a1a ground, #9fb0e8 periwinkle, #6ff3ff cyan, #ffd76a gold),
  letterspaced caps everywhere, every planet uses the same soft-halo language. Deduct: gold appears only on the
  game-over score, so it reads as an accident rather than a system.
- Motion: **3** – Orbits are smooth, the CTA breathes, the score ticks. But the probe is gone in well under a second
  with a ~30px trail, so the one motion that matters is invisible.
- Feel: **2** – Drag gives a fixed-length straight dotted line and a ~10px arrowhead. No charge, no taper, no curve,
  no planet reaction. Release gives a small puff and a speck.
- Finish: **3** – No debug widgets, bespoke mute button, safe-area insets handled. But see the ranked list.
- Originality: **3** – The chain concept is good and the halos are its own. The rendering kit (flat radial spheres,
  thin orbit circles, dotted aim line) is the default space-demo vocabulary.

## What doesn't work, ranked
1. **Blocker – aim preview is a straight ruler.** No curvature, no gravity, no highlight of the planet it would
   graze, no fade. The player cannot see where the probe goes; the piece never shows its own physics at decision time.
2. **Blocker – "PAUSED" is illegible over the sun** (shot 11). The radial scrim is centred on the viewport, the sun
   is at 50%/43%, and the star's white core burns straight through "U" and "S". "PRESS P TO RESUME" is near-invisible.
3. **Major – the star has no bloom.** It is a soft brown-orange disc with a diffuse halo; it never reads as a light
   source, which is why the title screen feels dead.
4. **Major – attract popups collide with the title** (shot 03). Score text renders over the wordmark.
5. **Major – phone portrait does not recompose.** Launcher pad sits ~30px from the left edge, hugging the border
   (shot 16), and the hint orphans "TO FLY" onto a second line.
6. **Minor – the probe is a speck.** Trail is short and thin; you cannot follow the arc that just scored.
7. **Minor – game-over vertical rhythm is uneven** (shot 14): "SCORE" crowds "RUN OVER" while the gap to the CTA is
   much larger; the sun's halo washes the "SCORE" label.

## Top 3 changes with the most impact, in order
1. **Make the aim preview a real gravity trajectory.** Integrate the actual physics 4-6 s ahead and draw that curve:
   taper and fade the dots along its length, and light the ring of the first planet it would graze with a ghost
   "×2" at the contact point. This is the signature visual and the shareable screenshot; a ruler throws away the premise.
2. **Give the sun a corona and get the title off its axis.** Layered additive radial gradients, a slow 4-6 s pulse,
   a faint anamorphic streak. Then either shift the title block off the star's vertical axis or key the scrim to the
   sun's live position, so the wordmark sits on clean navy. Suppress attract-mode score popups while the title is up.
3. **Make the probe and the flyby an event.** Persistent tapering trail for ~1 s after the probe resolves, brighter
   bloomed head, and on a chain: a shockwave ring from the planet, its halo flaring in its own colour, a brief
   time-dilation, and the multiplier bumping to gold (the `.hot`/`.bump` CSS is already there and unused in my session).

## Things to protect (what already works and must not be lost)
- The palette discipline and the letterspaced-caps type system — cohesive, and it survives every screen.
- The gold thin-weight score on game over: the single best typographic moment in the piece.
- The per-planet coloured halo language (violet / cyan / teal / coral / amber) — that is the piece's own look.
- The attract mode genuinely plays and scores unattended; do not let polish regress that.
- Zero console errors, custom mute control, `prefers-reduced-motion` and safe-area handling all present.