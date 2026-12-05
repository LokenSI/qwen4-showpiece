# QA 06 — Art-Director Report — PERIHELION

Round 06 (third pass) · judged with fresh eyes from a cold open and three played runs. Nothing was fixed by the judge.
Date: 2026-12-05 · Evidence in `qa/shots/` (06-*), each inspected individually. Console: 0 messages across the whole session.

## First impression: 4 / 5 — PASS (gate ≥ 4)

A cold 1920×1080 load now reads as a finished, confident piece. The single biggest win since round 04: the sun on the
title/attract screen is finally as incandescent as in play — white-hot core, warm limb, horizontal anamorphic streak
and a real bloom halo (06-01/02/03). The wordmark sits on clean navy above the star, tagline and CTA are legible, and
within a second the attract probes are sweeping long cyan gravity-arc trails through the system. The first five seconds
now sell the game's best asset instead of an inferior version of it. It stays at 4 rather than 5 because two moments
still under-sell: the aim preview's far half fades before its payoff markers land, and the crash flash blows the whole
deep-navy frame out to grey for a beat.

## What works (keep — do not regress)

- **Palette + lighting coherence.** One disciplined system everywhere: #070a1a ground, periwinkle type, cyan trails,
  gold score/chain accents. The incandescent sun with its streak reads as the piece's light source on every screen
  (title 06-01, play 06-04, game-over 06-10, phone 06-12/06-13).
- **Attract mode is alive.** Demo probes fire unattended and draw long tapering gravity arcs (06-02/06-03); planets
  drift; the launcher ring carries a slow idle breath and a bright ready-dot so it reads as the interactive element
  (round 04's "faint smudge" is gone).
- **Aim preview is now a real physics curve**, not a ruler (06-05/06-08/06-18): dotted cyan arc from the launcher, a
  charged gold ring while dragging, a teal graze ghost-ring with a "+100" label on the planet it would chain, and a
  crash × where the path dies. The launcher also shows an aim arrowhead. This is the shareable screenshot.
- **Flight trail.** The probe head is a bright bloom with a smooth tapering ribbon behind it (06-09) — the arc you just
  scored is legible, fixing round 02's "speck."
- **Chain feedback.** Graze produces a gold ring on the planet plus "CLOSE +200 / +100" popups (06-06); the code also
  drives a gold `.hot`/`.bump` multiplier at ×4+ and a brief hitstop on hot chains, so the escalation juice exists.
- **Game-over panel.** Lighter scrim now lets the system show through as aftermath (06-10); gold thin-weight score is
  still the best typographic moment; vertical rhythm is even.
- **Pause.** The eclipse scrim dims the world AND the HUD together (06-14) — "PAUSED" is legible and the frame reads as
  the world holding its breath. Round 04's full-bright-HUD-over-scrim is fixed.
- **Reduced motion is genuine**, not cosmetic: `main.js` gates fx/renderer on `prefers-reduced-motion` and `ui.css`
  kills animations/transitions.
- **Typography** holds at every size I checked (390×844, 1280×720, 1920×1080): tracked caps, clean hierarchy, CTA copy
  adapts to touch ("TAP TO BEGIN").

## What doesn't work

1. **Aim-preview payoff still fades before it pays (minor→major).** In 06-05/06-08/06-18 the dotted line is bright and
   dense at the launcher but thins to near-invisibility over its mid/far half, and the crash × is a small white mark.
   The graze ring + "+N" is the one payoff that reads well. The eye loses the line before it reaches the promise, so
   confidence in the aim is only half-sold.
2. **Crash flash is a full-screen blowout (minor).** 06-06 catches the crash moment with the entire background lifted
   from deep navy to flat grey-lavender and the sun flaring oversized; by 06-07 it has settled. The weight is there
   (round 04 asked for it) but a whole-frame white wash risks reading cheap; a localized shockwave would keep the
   palette intact.
3. **Phone portrait is composed but not centred (minor).** 06-12/06-13 at 390×844: system scaled up and launcher moved
   to thumb-reach lower-left (both round-04 fixes landed), but the orbital centre sits right of the optical centre and
   the top ~180 px is still empty sky, so the frame reads slightly off-balance in portrait.
4. **Idle-return does not fire during an active run (functional, spec deviation).** The brief says idling ~15 s returns
   to attract; the code only auto-returns from game-over (`gameoverT = 15`, `main.js:106/239`). I idled 16 s mid-run
   (06-15) and stayed in play with the HUD up. A scroller who puts the page down mid-run never sees the attract loop
   again until they finish the run.

## The three changes with the most visual impact (ranked)

1. **Aim preview — keep the line alive to its markers.** Element: `simulatePath` preview dots + crash × / graze ring.
   Change: floor the dot alpha at ~half the start value for the whole path (fade only the last few dots) and scale the
   crash × up ~1.5× and brighten it, matching the graze ring's already-good stroke. Why first: it is the core
   interaction and the teaching tool; the promise should read at a glance on desktop and phone.
2. **Crash/chain flash — localize the blowout.** Element: the crash shockwave / screen flash (`fx.shake`/flash path).
   Change: replace or supplement the full-frame white wash with a localized expanding shockwave ring plus a brief
   radial pulse at the impact point, keeping the surrounding navy intact. Why second: the failure moment should have
   weight without turning the whole piece grey for a beat.
3. **Phone portrait — centre the system.** Element: portrait layout scaling/anchoring. Change: shift the orbital centre
   toward the optical centre (nudge left) and trim the top dead band so the portrait frame feels deliberately composed.
   Why third: phone users get the whole piece in one frame and it is one nudge away from feeling right.

## Blockers

None. No screen is broken, no text is unreadable, the console is clean (0 errors/warnings across the entire session),
and motion is smooth. The piece passes the first-impression gate.

## Evidence

`qa/shots/`: 06-01/02/03 (cold title + motion triple), 06-04 (play), 06-05 (aim, crash ×), 06-06 (chain + flash),
06-07 (settle), 06-08 (aim 2), 06-09 (flight trail), 06-10 (game over), 06-11 (restart), 06-12 (phone play),
06-13 (phone title), 06-14 (paused), 06-15 (idle, no return), 06-16 (1280 play), 06-17 (1280 title), 06-18 (graze
preview with ring + "+100").