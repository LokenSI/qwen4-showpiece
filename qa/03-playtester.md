# Playtest 03 – M4 hardening, final round

Verdict: FIX

## Blockers
None. No crash, no page-originated console message all session (final `console`: 0 errors, 0 warnings),
every state reachable, restart works, best score persists.

## Major
- **Attract mode degrades if you leave the title screen up.** I left the page untouched for 60s. The demo
  ghost reached combo 15 at t=36s (19 at 45s, 28 at 53s), so a gold "OVERDRIVE ×2" banner sits over the
  PULSAR wordmark while score and lives are hidden by `body[data-state="attract"]` — a gameplay banner with
  nothing to explain it — and the additive gold corona blows the star out to a flat grey disc instead of an
  incandescent one (the extra white core sprite drawn only when `W.mode !== 'playing'` saturates it).
  Screenshot: qa/shots/03-attract-60s.png, same leak caught earlier in qa/shots/03-muted.png.
  Cause is an asymmetry: `ui.sync` toggles `#odbanner` on `W.od > 0` with no mode check and `startOD()` fires
  its hook regardless of mode, whereas the level toast *is* gated on `W.mode === 'playing'`.
- **The trail ribbon folds into a hard corner at the outer boundary, inside the first second of every run.**
  I tapped to start and released: `prn` runs 0.55 → 0.94 in ~0.6s and pins at the R_OUT clamp. The ribbon is
  a clean arc at 650ms and has an obvious ~75° crease by 1056ms (qa/shots/03-kink-t651.png vs
  qa/shots/03-kink-t1056.png, crease at ~870,158); also visible in qa/shots/03-restart.png and
  qa/shots/03-w1920-playing.png. This is the piece's signature visual, and it breaks in the first-impression
  window. The simulation itself is continuous — 33,513 trail samples, zero discontinuities, max 14.1° per
  60Hz sample — so it is a smoothing/clamp issue in the renderer, not a physics jump.

## Minor
- **Losing the combo is invisible.** `breakChain()` only calls `audio.comboLost()`; the multiplier silently
  drops ×3 → ×1. Any expired spark zeroes the chain and sparks live 9-14s, so the harshest rule in the game
  is never explained to the player.
- **The 0.8s `overLock` eats a mashing player's first restart tap.** Tap 3-4 times at the moment of death,
  nothing happens and it reads as a freeze; a tap ~1s later restarts fine.
- **320px:** the subtitle "a one-button orbital dive" wraps with an orphaned "dive". qa/shots/03-w320-attract.png
- **390×844:** the arena is ~183px radius, leaving big empty bands; the playfield uses barely a third of the
  screen height. qa/shots/03-phone390-playing.png
- **Idling now costs lives** (round 01's minor is fixed) but overshoots: a player who does nothing loses all
  three lives in ~30-45s (observed idle run ended SIGNAL LOST at score 40). Hesitation is punished.

## Nit
- The game-over HUD score (top-left, 55% opacity) duplicates the overlay's "SCORE n" line.
- The ghost's trail sweeps through the wordmark and over "click · tap · space" on wide screens.

## Fine, briefly
0 console messages; attract → playing → paused → over → restart all correct; Escape/P, M and the button;
right/middle click ignored; 40 rapid Space presses start exactly one game; multi-touch holds until both
pointers lift; auto-pause on tab hide, no auto-resume on return, score preserved; resize mid-game at
390×844 / 1920×1080 / back to 1280×720 keeps sim and backing store correct, no scrollbars; OVERDRIVE, level
toasts and the gold ×16 multiplier all fire under heavy play; `prefers-reduced-motion` detected and honoured
(no particles, no shake); hint clear of the mute button below 480px; title no longer clips at 320px.

## What a first-time user experiences in the first 10 seconds
The page opens live: PULSAR breathing over a pulsing star, a ghost mote trailing light behind the wordmark,
"click · tap · space" blinking. It is obvious something is moving and obvious how to begin, and holding the
single hint back until the first click is the right call. But nothing on the title screen says what the mint
sparks or magenta shards are for, so the first few seconds are spent guessing; and within a second of playing,
the ribbon that is the whole visual identity creases.

## Frames per second (software rendering): 61
61 at 1280×720, 60 at 1920×1080 (`__debug` frameMs 16.67 / 17.17). No regression vs round 01's 61.