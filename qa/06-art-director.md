# Art direction 06 – confirming pass after the round-05 polish

Verdict: FIX – all three round-05 items landed on screen, but one defect class recurred on the play screen with stronger evidence than any earlier round.

## What I saw
- Cold open (06-cold-t0/t1s/t3s): clean navy poster, incandescent star with amber corona, glowing PULSAR, comet weaving its beaded trail; no circle, no veil. Round-05 #2 fixed on desktop attract and on SIGNAL LOST (06-over-desktop).
- Attract dwell 45 s, 3 level-ups (06-attract-d15/d30/d45 + 100 ms ring log, 42 rings): zero gold, every ring a mint collect ring; no circle crosses the wordmark. Round-05 #1 fixed. Level-4 dwell (d45) busier (shards/sparks) but still composed.
- In-play ripple: 4 of 8 sampled play frames show the soft amber band stacking on or beside the corona as a tan bubble or concentric rings: 06-play-rise (muddy disc + rim), 06-play-b1 (ring hugging the corona, tree-ring), 06-play-b2 (two concentric tan rings, orbit diagram), 06-phone-play. Clean frames: 06-play-t1/dive/b3; 06-play-b4 single separated band acceptable. Round-04 top-3 #1 ("ripple light, not line") is half-fixed: attract is clean, play still reads drawn.
- OVERDRIVE (06-od-1/2): one gold family, ripple correctly muted; the round-05 OD mud note stays fixed. (Combo primed via debug hook to reach OD; the collect→OD transition itself was real.)
- Phone 390×844: attract and over are real posters (06-phone-attract, 06-phone-over); wordmark→star gap now ~115 px, was ~200. Over keeps a ~210 px empty band between star and score row; play letterboxes the arena (known, acceptable).
- Pause (06-pause-play): the centred bed dims the star to a smudge behind PAUSED – the last overlay that still veils. Over posters keep three dim life dots top-right (06-over-desktop, 06-phone-over): leftover UI in a shareable frame.
- Reduced motion (CDP emulate + reload, 06-reduced-attract): static pulse, clean poster, 60 fps. Console 0 errors / 0 warnings across every state tested.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 4 – first 3 s are the cleanest yet (no veil, no circle): living star, glowing wordmark, comet arc. Held from 5 because the hook promise is 12 px dim type and the resting corona is a diffuse blob without the namesake pulse structure.
- Cohesion: 4 – one palette and type voice across desktop, phone posters and reduced motion; the tan ripple band is dust-coloured in a cyan/gold system (06-play-b1/b2).
- Motion: 4 – 60 fps, frameMs 16.7, eased tangent-continuous comet; the stacked ripple rings are the one motion that reads as drawn geometry (06-play-b2).
- Feel: 4 – collect, OD, restart all read; hit impact localised per round 05 (not re-captured this round, screenshot cadence too slow for the flash window).
- Finish: 3 – held at 3: the ring/mud class captured 4× on the primary play screen, dim life dots on both over posters, paused bed smudge. Clean console and no debug widgets are credits.
- Originality: 5 – beaded comet over a beating star, one-button dive: ownable, nothing template-shaped.

## Top 3 changes with the most impact, in order
1. Delete the ripple/corona stack in play: as the soft band's radius crosses the corona plateau, fade its alpha to 0 (or stagger spawns so only one ripple is ever live, or tint it cyan-white so it reads as light). 06-play-rise/b1/b2/phone-play show it turning the hero star into a tan tree-ring – the exact screenshot a player would share.
2. Un-veil and clean the over/pause furniture: give #paused the no-veil treatment (its centred bed smudges the star, 06-pause-play) and fade the three dim life dots top-right on the over posters (06-over-desktop, 06-phone-over) so the shareable frame has no leftover UI.
3. Tighten the phone over poster: ~210 px of empty navy between the star and the score row (06-phone-over). Pull the score block up or seat the star slightly low so the three clusters read as one poster rhythm instead of islands.

## Things to protect (what already works and must not be lost)
- Ghost comet and tangent-continuous beaded trail (06-cold-t1s, 06-phone-attract).
- Un-veiled incandescent star on every poster, desktop and phone (06-cold-t3s, 06-over-desktop, 06-phone-over, 06-reduced-attract); no global scrim may return.
- Attract ring discipline: level-up gold ring stays gated to play (42-ring log, zero gold).
- Gold OVERDRIVE as one family with the ripple muted (06-od-1/2); localised hit impact, no full-frame wash; hidden HUD score on over.
- Phone poster compositions and the hint lifted clear of the mute button; reduced-motion static pulse at 60 fps; clean console.