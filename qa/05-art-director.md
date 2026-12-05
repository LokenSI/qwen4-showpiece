# Art direction 05 – confirming pass after the round-04 polish

Verdict: FIX. One of the three claimed fixes landed; two did not, and one defect class recurred on the title screen.

## What I saw (vs the three round-04 items)
1. Beat ripple "light, not line": landed for the ripple itself (05-play-hold1/rel1: soft warm band, no crisp edge;
   nothing sweeps the wordmark in the first seconds, cf 04-cold-t3s). But the level-up ring (world.js:186, hard 3px
   gold stroke, 0.08→1.05) still fires in attract and cuts a crisp perfect circle through "L S" and the subtitle every
   ~20s of dwell — measured 2 level-ups in 45s, captured 3× (05-attract-levelup-ring, 05-attract-lvl2/lvl3). Same
   defect, same screen, now proven recurring. NOT fixed.
2. Phone 390×844: fixed where it matters. 05-phone-attract is a real poster (wordmark top, star hero mid-frame,
   sub+hint bottom). Leftovers: phone over screen gets no poster treatment (05-phone-over: small type block in navy),
   and the play screen still letterspaces the arena with empty bands (geometry-inherent, acceptable).
3. Incandescent star in every state: NOT fixed. Desktop attract and SIGNAL LOST still show a pale grey-lavender disc
   behind the type (05-zoom-star-attract, 05-over, 05-zoom-star-over, 05-reduced-attract). The portrait-phone media
   query drops the plate bed and the phone star reads warm — proof the veil is the cause and the fix is available.
- Protect list all intact: ghost comet + beaded trail smooth (05-cold-t1s/t3s, 05-attract-lvl2); palette discipline;
  localised hit impact with no full-frame wash, now visually confirmed (05-hit-now); HUD score hidden on over;
  gold OD reads as one family (05-od-play); console 0 errors / 0 warnings, fps 60, frameMs 16.7 throughout.
- New note: in OD the soft ripple stacks with the gold corona into a muddy tan "bubble" around the star
  (05-od-play, 05-bot-collect1) — light in principle, dust-coloured in practice.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 4 – the first 3s are cleaner than round 04 (no circle at t3), but the grey moon behind the type
  and the level-up circle at ~15s keep the ceiling at 4.
- Cohesion: 4 – one palette and type voice; the veiled grey star and the tan OD bubble are the off-model notes.
- Motion: 4 – 60fps, eased arcs, trail tangent-continuous; the level-up circle is the one motion that reads as drawn.
- Feel: 4 – hit impact now confirmed localised and punchy; OD/collect/restart all read. Trail goes sparse-dotted at
  high rim speed (05-bot-collect1) — a watch item, not a regression.
- Finish: 3 – down from 4 on new evidence: the drawn circle through the wordmark is recurring on the hero screen
  (captured 3×), and the phone over screen is uncomposed. Round 04 could only call it occasional.
- Originality: 5 – beaded comet over a beating star, one-button dive: ownable, nothing template-shaped.

## Top 3 changes with the most impact, in order
1. Kill the last drawn circle: gate the level-up ring to `W.mode === 'playing'` or spawn it soft like the beat
   ripple (world.js:186). It is the only remaining crisp full-frame stroke and it crosses the wordmark every ~20s of
   title dwell — the exact thing this polish round was supposed to delete.
2. Un-veil the star on desktop attract/over: the plate's dark bed is what greys the core. Drop or lighten it the way
   the portrait-phone query already does, or put a warm radial scrim behind the type instead of a flat veil, so the
   core reads white-hot with an amber corona behind the type in every state.
3. Give #over the same portrait-phone poster treatment as #title, and close the ~200px empty gap between the phone
   wordmark and the star (nudge the wordmark down or scale type/arena) so no phone screenshot is half navy.

## Things to protect (what already works and must not be lost)
- Ghost comet weaving the wordmark and the tangent-continuous beaded trail; no smoothing pass may re-crease it.
- Localised hit impact (magenta bloom + shock ring at the player, edge-only vignette) — verified this round, keep it.
- Gold OVERDRIVE as one family (banner, ×8, trail, corona); palette discipline; dust-band boundary.
- Phone title poster composition; hidden HUD score on over; clean console and 60fps.