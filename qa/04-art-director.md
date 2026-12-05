# QA 04 — Art-Director Report — PERIHELION

Round 04 · stage M4 (harden/polish) · judged with fresh eyes from screenshots and a short played run. Nothing was fixed by the judge.
Date: 2026-12-05 · Evidence in `qa/shots/` (ad04-*), all inspected individually.

## First impression: 4 / 5

A fresh 1920×1080 load reads as a finished piece: a glowing tracked-caps wordmark over a living orbital system, one tagline, one CTA, deep-navy field with warm planet accents, and motion visible within a second (planets drift, attract trails rewrite). Nothing looks broken, debug, or unfinished. It loses the point because the first screen renders the game's key light — the sun — *worse* than the game itself does: under the title's centred CSS scrim the incandescent core reads as a grey-lavender, dusty tan disc, while every in-play frame shows a white-hot star with anamorphic streaks. The player's first five seconds are sold by the inferior version of the piece's best asset.

## How I judged

- Fresh open at 1920×1080; three title frames ~1.5 s apart for motion; then a full run: start → aim → fire → graze chain → crash → pause → game over → attract return. Console: 0 messages all session. fps 57–60 (headless SwiftShader).
- Composition checks at 390×844 and 1280×720.

## Blockers

None. No screen looks broken or unfinished; HUD, panels and canvas chrome all read as intentionally designed.

## Majors

1. **Title/attract sun is desaturated by the title scrim.** (ad04-01/02/03/13/14/21 vs ad04-04/05/15/22) The `.screen` scrim (`app/css/ui.css` ~42) is a radial veil centred at 50%/50% at `rgba(7,10,26,0.6)` — exactly where the sun sits on the title — so the white-hot core turns grey-lavender with a muddy tan limb, no bloom, no streaks. In play the same sun is incandescent. The canvas eclipse scrim (`app/js/render.js` ~487) is correctly gated to pause/game-over; the title instead gets a flat centred veil over its own star. The first impression shows the worst-rendered version of the game's signature light.
2. **Aim-preview payoff fades before it pays off.** (ad04-05, ad04-08, ad04-19) The dotted preview tapers to near-invisibility over its mid/far half, and the end markers — crash ×, graze ghost ring with "+N" — are small and dim against the starfield. The preview is the game's teaching tool; its promise ("this line chains ×3" / "this line dies") should read at a glance, but the eye loses the line before the payoff.
3. **Phone portrait is letterboxed, not composed.** (ad04-16/17/19/20 at 390×844) The system sits in a centre band with ~230 px of empty sky above and ~150–180 px below the hint line; the launcher rests at left-middle (~50,627) instead of a thumb-reachable lower corner. It works, but the frame feels like a desktop layout dropped into a tall window rather than a portrait composition.

## Minors

- Pause screen: HUD (score, probe dots, BEST) stays full-bright over the eclipse scrim (ad04-11); dimming it with the scene would make the pause feel like the world holding its breath.
- Game-over scrim is heavy enough that the world all but vanishes (ad04-12); a hint of the system showing would make the moment read as aftermath rather than a blank wall.
- Crash feedback reads modest in stills (ad04-07): sparks without a visible flash or shockwave ring; the failure moment deserves more weight. (Caveat: a still can catch the burst after it faded.)
- Attract-mode launcher ring reads as a faint smudge at title scale (ad04-01); a slow idle pulse would mark it as the interactive element it is.
- Purple planet halos occasionally clip the wordmark/tagline's right edge in some attract frames (ad04-02/03); the top-band shade (`render.js` ~501) covers crossings mostly but not the side edges.
- At 1280×720 the CTA sits close under the sun's bloom (ad04-21); still legible, but the margin is thin at mid sizes.

## The three changes with the most visual impact (ranked)

1. **Sun on the title/attract screen — make it as incandescent as in play.** Element: sun bloom/core plus the `.screen` scrim (`app/css/ui.css` ~42). Change: stop veiling the star — either cut a hole in the title scrim at the sun's live screen position (same keyed-scrim technique the canvas already uses for pause/game-over), or anchor the title scrim to the top text band instead of 50%/50%, and/or boost the sun's core bloom and anamorphic streak while in attract so it survives whatever veil remains. Why first: the first screen is the first impression, and it currently shows a dusty marble where the game promises a star.
2. **Aim preview — keep the line alive to its end marker.** Element: the simulatePath preview dots and their end markers (crash ×, graze ghost ring "+N"). Change: flatten the taper (floor dot alpha at about half the start value for the whole path, fading only the last few dots) and enlarge/brighten the end markers (crash × ~1.5×, ghost-ring stroke and "+N" label a step larger and warmer) so the preview's promise reads at a glance on desktop and phone. Why second: it is the core interaction; confidence in the aim line is confidence in the game.
3. **Phone portrait — recompose the frame.** Element: portrait layout scaling/anchoring and the launcher anchor at 390×844. Change: scale the orbital system up (or shift its centre) so it fills more of the portrait height, cutting the top/bottom dead bands, and move the launcher toward the lower-left corner within thumb reach, keeping the hint line as the bottom anchor. Why third: phone users get the whole piece in one frame; today that frame feels letterboxed.

## What is working (keep)

Cohesive deep-navy + warm-amber palette; glowing tracked-caps wordmark with clean hierarchy (gold score on game over); planets as glossy shaded marbles with score-band rings; trail ribbon and probe-head bloom; HUD chrome (score ×mult, probe dots, BEST, hint line, mute) reads finished, not debug; attract mode is alive and loops cleanly; motion is smooth (57–60 fps headless).

## Evidence

`qa/shots/`: ad04-01…03 (title motion triple), ad04-04/05 (play/aim), ad04-06 (flight), ad04-07 (crash), ad04-08/09/10 (aim/chain), ad04-11 (pause), ad04-12 (game over), ad04-13/14 (attract return/sun), ad04-15 (play sun), ad04-16…20 (phone 390×844), ad04-21/22 (1280×720 title/play).