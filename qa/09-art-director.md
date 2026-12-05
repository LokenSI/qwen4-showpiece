# Art direction 09 – confirming round 09 (round-08 fix verification)

Verdict: PASS – both round-08 minors landed, protect list intact, console 0/0 after reload and after the
attract→play→pause→over→restart cycle. 0 blockers, 0 majors.

## Fix 1 – phone portrait type band (clamp(48px, 9vh, 96px))
- Landed and measured: plate padding-bottom computes 75.96px at 844h; attract subtitle now 598–616 / hint
  652–667 (round 08: ~678/733). Corona-to-subtitle seam is ~85px, the same family as the wordmark-to-corona
  gap (~90px) – the poster reads as one rhythm now, no floating mid-seam (09g, 09h, 09l).
- Paused plate carries the fix too: resume hint 657 + "hold to dive · release to rise" legend 757 form one
  band under the corona, legend clear of the mute (09i). No type touches mute, edges, or itself on any phone
  poster (hint right edge 315 vs mute left 326, and vertically separated anyway).
- Desktop unchanged: 1280x720 attract and paused bands sit exactly where round 08 had them (09a–09e);
  the portrait media block does not leak.
- Trade-off observed, not a complaint: the freed space moved to the footer (~175px navy below the hint with
  the mute alone at bottom-right). With fresh eyes it reads as an intentional footer zone, not a seam.

## Fix 2 – muted slash cyan-white
- Landed: computed slash stroke rgb(207,232,255) at opacity 1, .muted class present. 7x magnifier on both
  viewports (09f, 09k): the slash is calm cool-white, crisp against the slate speaker and dimmed waves;
  muted state still unmistakable at a glance (slash + faded waves + dim glyph). The last danger-family note
  on a calm control is gone.

## Protect list spot-check
Ghost comet + beaded trail alive (09c, 09e, 09h, 09i, 09l); un-veiled incandescent star on every poster
captured, no scrim (desktop attract/paused, phone attract/paused/over); no gold and no breath rings in any
attract capture, only the thin orbit guides; gold OD family not re-triggered this round (combo never hit 15)
– carried from 08, code path untouched; reduced-motion pulse is a JS path, untouched by these CSS-only edits;
console 0 errors / 0 warnings after reload AND after the full cycle incl. three forced star dives and restart.

## Scores (1-5, 5 = would stop me scrolling and make me share it)
- First impression: 5 – desktop first frame still gallery-grade; the phone poster, the weakest surface in 08,
  is now fully composed.
- Cohesion: 5 – the cyan-white slash pulls the mute control into the star's light family; palette is closed.
- Motion: 5 – comet arc, corona swing and spark drift all read in stills taken seconds apart; unchanged.
- Feel: 4 – unchanged from 08: collect/pause/mute/restart all read; hit-impact window still uncapturable at
  screenshot cadence, code-gated only.
- Finish: 4 – clean console, nothing cut off; one carried nit below keeps it from 5.
- Originality: 5 – beaded comet over a beating star, one-button dive: ownable, nothing template-shaped.

## Remaining (all optional polish, none blocking)
1. Carried from 08 minor #2: transient sprites still hug the hero wordmark/star on desktop posters
   (09a: two shards flanking "A R"). Nudge attract spawn angles off the type columns if ever revisited.
2. Phone attract footer is the emptiest zone now (~175px). A faint best-score line in the band, or seating the
   star ~15px lower in portrait, would tie it down. Optional.
3. The #over band sits ~37px lower than the attract/paused band on phone (09j vs 09g); only visible flipping
   between posters. Optional alignment.

## Things to protect (unchanged from 08)
Ghost comet + beaded trail; un-veiled incandescent star on every poster, no global scrim; attract ring
discipline (no gold/breath rings outside a real run); gold OD family with breath muted; localised hit impact;
hidden HUD score on over; phone hint and legend clear of mute; reduced-motion static pulse; console 0/0.