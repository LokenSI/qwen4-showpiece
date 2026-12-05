# Art direction 08 – confirming round 08 (round-07 fix verification)

Verdict: PASS – all three round-07 fixes landed, protect list intact, console 0/0. 0 blockers, 0 majors.

## What I saw
- Round-07 #1 breath band: 4 gated play captures (08c-play-soft5/softb2/dive1/rise1) + phone-play: the band is a
  diffuse cyan-white wash outside the corona plateau; no rim line, no dark moat, no stacking in any frame.
  On-family. At max radius (rise1, phone-play) it is the roundest element but edges stay soft.
- Round-07 #2 attract pulse: objective in-page luminance trace, 200 samples/20 s at the star: clean ~2.0 s sine,
  min 179 / max 292 (±25 % swing). Visually 08b-attract-p2 (trough, compact corona) vs p4 (peak, broad corona):
  the namesake beat reads at a glance now. Cold open 08a-cold-t0/t12s: poster-quality first frame, un-veiled star.
- Round-07 #3 phone posters: over (08g-phone-over) title/star/score/hint read as one rhythm, island closed;
  attract (08g-phone-attract) balanced top/bottom but ~190 px of near-empty navy still sits between corona and
  subtitle — the weakest seam left. No type collides with mute or edges on any phone poster.
- Protect list: ghost comet + beaded trail intact (08a-t12s, 08b-p4, 08g-phone-attract, 08i-reduced-attract);
  un-veiled incandescent star on every poster, no scrim (cold/pause/over/reduced, desktop + phone); attract ring
  discipline 200-sample log: 0 soft, 0 gold outside a real run; gold OD one family, breath muted (08d-od-1/2,
  soft rings = 0 while od > 0); HUD score + life dots hidden on over (08f, 08g-over); phone hint clear of mute;
  reduced motion static pulse at 60 fps (08i); resize mid-play clean (08h-resize-midplay); mute flips icon
  (08h-muted); console 0 errors / 0 warnings after reload AND after a full attract→play→pause→over→restart cycle.
- Hits landed naturally during my run (lives 3→1 unforced), so the hit path is live; impact frame again uncapturable
  at screenshot cadence (as rounds 06–07); gate verified in code (hitstop 0.07, shake, flash, invuln 1.6).

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 5 – first frame is a gallery poster and the pulse now swings visibly within the first 2 s;
  nothing in the first 3 s needs input or explanation.
- Cohesion: 5 – the grey breath was the last off-family note; the wash now belongs to the star's own light system.
- Motion: 5 – no drawn-geometry reads left: eased comet, swinging corona, soft wash, 60 fps everywhere sampled.
- Feel: 4 – collect/combo/OD/restart/mute all read; hit-impact window still uncaptured by cadence, code-gated only.
- Finish: 4 – clean console, no cut-off or debug furniture; residual nits below keep it from 5.
- Originality: 5 – beaded comet over a beating star, one-button dive: ownable, nothing template-shaped.

## Minors
1. Phone attract: ~190 px navy gap between corona bottom and subtitle; balance it (seat star ~20 px lower or lift
   the type band) and the portrait poster is fully composed.
2. Transient sprites hug the hero star on posters (08f-over-desktop: two shards + a mint spark at the star's left;
   08b-attract-p4: shard cluster at the wordmark). Carried known limitation; nudge attract spawn angles off the
   type columns if ever revisited.
3. Muted icon's slash is magenta (08h-muted) — the shard/danger family on a calm control; a cyan-white slash would
   sit better.

## Nits
- Breath band is now near-invisible on some desktop frames (softb2): safe side of the round-07 complaint; a touch
  more presence is optional, not required.
- Max-radius breath ring is the roundest element in play; acceptable as edge light.

## Things to protect (unchanged from 07, re-verified)
Ghost comet + beaded trail; un-veiled incandescent star on every poster, no global scrim; attract ring discipline;
gold OD family with breath muted; localised hit impact; hidden HUD score on over; phone hint clear of mute;
reduced-motion static pulse at 60 fps; console 0/0.