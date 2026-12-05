# Art direction 04 – confirming pass after the round-03 fixes

Verdict: PASS – both claimed fixes read as fixed with fresh eyes; no blockers. First impression holds at 4/5.

## What I saw
- Attract left untouched 65s+: no gold banner over the wordmark (opacity 0), corona intact, combo 70 / od 0, 60fps
  (04-attract-t20/t40/t65). Fix 1 reads as fixed against qa/shots/03-attract-60s.png.
- Fresh run first second plus a hold-then-release run: the beaded trail stays tangent-continuous as it eases along
  the rim, no elbow anywhere (04-fresh-t06/t10/t15, 04-run-rel3/7/14). Fix 2 reads as fixed vs 03-trail-crease.png.
- Legit in-play OVERDRIVE (04-od-real): gold trail, gold banner and gold ×8 multiplier read as one family. Post-hit
  frames show no full-frame red wash or blown highlight, so the round-02 hit re-author landed. Console 0 errors /
  0 warnings, frameMs 16.8. Over screen composes well and the duplicated HUD score is gone.
- Capture limit, stated honestly: screenshot latency here outran the hit-flash window (frames at +180ms post-hit and
  immediately after forcing flash=1 both show none of the impact), so I judge its strength from code only.

## Findings, ranked
1. Two crisp perfect circles stack into an orbit diagram. The star's beat halo stroke and the per-beat amber ripple
   (world.js ring 0.4→1.06, 2.4px) are both uniform lines; 04-collect-now catches both on screen at once, and in
   attract/over the ripple sweeps through the PULSAR wordmark and the phone type stack (04-attract-t20/t65,
   04-phone-attract). Leftover of round-02 top-3 #2: the bounds got dust-banded, but this ring is still drawn, not
   breathed. It is the single most "diagram"-looking element in the piece.
2. Phone 390×844 wastes the frame: arena ~43% of the height with dead navy bands above and below, and the ripple
   cuts the title stack (04-phone-attract, 04-phone-play). Half of LinkedIn traffic would see a half-empty poster.
3. The star goes flat under overlays: in attract and on SIGNAL LOST the core is a pale grey disc, not incandescent
   (04-hit-forced over-screen, 04-attract-t65), while the in-play star (04-run-rel3) is right.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 4 – the title screen is genuinely alive and the comet trail is beautiful; held from 5 by drawn
  circles crossing the wordmark and the flat star disc behind the type.
- Cohesion: 4 – one palette, one type voice, gold OD belongs; the crisp circle strokes and grey overlay star are the
  only off-model notes.
- Motion: 4 – 60fps, eased arcs, rim damping now continuous; the ripple is the one motion that reads as drawn.
- Feel: 4 – OD, collect and restart all give clear feedback; the hit's localised glow was too brief for my capture
  cadence to verify in motion, the only feedback I could not confirm.
- Finish: 4 – clean console, no debug widgets, tidy over screen; stacked circles and phone bands are finish notes.
- Originality: 5 – beaded comet over a beating star with a one-button dive is ownable; nothing reads as a template.

## Top 3 changes with the most impact, in order
1. Make the beat ripple light, not line: swap the 2.4px stroked circle for a soft radial band (gradient stroke,
   alpha and width falling with radius) or a brightness bloom on the star, and fade it out in attract/over so it
   never crosses the wordmark or the type stack.
2. Re-compose 390×844: let the arena fill ~70-75% of the height, or move the title stack and hint into the bands,
   so a phone screenshot is a full poster instead of a small disc in navy.
3. Keep the in-play incandescent star gradient in every state; dim it for attract/over with a scrim or lower alpha
   instead of the saturating core sprite that leaves a flat grey disc behind the type.

## Things to protect (what already works and must not be lost)
- The ghost comet weaving the wordmark and the beaded tapered trail, including the new tangent-continuous rim
  easing – no clamp or smoothing pass may re-introduce the crease.
- Palette discipline (cyan player, mint collect, magenta danger, gold star/OD) and the dust-band outer boundary.
- Localised hit impact with no full-frame wash; hidden HUD score on the over screen.
- Clean console, 60fps, and the gold OVERDRIVE state reading as one family with trail and multiplier.