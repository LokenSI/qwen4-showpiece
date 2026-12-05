# PLAN — PERIHELION (gravity-surfing chain game)

Deadline: 2026-12-06 01:47 CET. Start: 22:17. Last 25% (after ~00:55): polish only.

## Concepts considered

### A. PERIHELION — gravity-surfing chain game  ← CHOSEN
- **Hook (1 line):** Launch a probe through a living solar system and chain planet flybys into a rising multiplier.
- **Core interaction:** Drag to aim (live trajectory preview under real gravity), release to fly. Gravity from the
  sun and every planet bends the probe; thread between orbiting worlds without crashing.
- **Wow moment:** A probe slaloms between orbiting planets leaving a glowing ribbon trail; each flyby pops a score,
  the multiplier climbs, the trail shifts cyan→gold. Near-misses pay double.
- **Attract mode:** An AI aims and launches demo probes continuously — the scene plays itself, beautifully, forever.
- **Biggest technical risk:** Physics/preview tuning (preview must be honest = same integrator) and keeping 60fps
  with glow. Mitigated by Canvas 2D + pre-rendered gradient sprites + pooled particles.

### B. LANTERN TIDE — generative night garden
- Hook: click to plant glowing seeds that grow into fractal flora; wind ripples the field.
- Wow: the garden blooming. Attract: autonomous blooming.
- Why not: interactivity feels thin, growth code is fiddly, "game" depth is weak for the time.

### C. DEPTH CHARGE — abyss descent
- Hook: hold to sink, release to rise through a collapsing cave; collect bioluminescence.
- Why not: level generation quality is a time sink; collision tunneling risk; less "poster" beauty.

**Why A:** strongest first five seconds (drag-aim-release is instantly understood and deeply satisfying), a solar
system is inherently beautiful, physics gives real mastery depth (leading moving planets, gravity assists), and
Canvas 2D additive glow is reliable and fast even on software rendering.

## Design spec

- **World:** 1000×1000 virtual units, square fits the screen's short side, centered (slightly high on portrait).
  Sun at (500, 430). Launcher station fixed at (150, 850). Out-of-bounds margin 250 beyond the square.
- **Bodies:** Sun (heavy, fatal). 5–9 planets on circular kinematic orbits (some retrograde), radii 16–30,
  orbit radii 130–400. Planet gravity bends the probe noticeably near it.
- **Probe:** launched at 130–280 u/s (drag length → power). Fixed-step sim (1/120, 2 substeps), semi-implicit Euler,
  speed clamp. Dies on: hitting sun/planet surface, or leaving bounds. 3 probes per run.
- **Scoring:** enter a planet's scoring shell (2.6×radius) once per flight → 100 × multiplier; chain++ per hit;
  multiplier = 1+floor(chain/2) capped ×9, resets on crash. Min distance < 1.6×r during a scored pass → "CLOSE"
  bonus +100 × multiplier.
- **Escalation (M3):** every 6 planets passed in a run → add a planet (max 9), orbits speed up ×1.05, sun pulses.
- **States:** ATTRACT (AI plays, title + "click to play") → PLAYING (HUD: score, best, multiplier, probes, hint)
  → GAMEOVER overlay (score/best, click to retry; idle 15s → ATTRACT). Pause on hidden tab / P / Esc.
- **Controls:** pointer drag = aim+power, release = fire; tap below threshold = cancel + hint pulse.
  Keyboard: ←/→ aim, ↑/↓ power, Space fire; Space/Enter start; M mute; P pause.
- **Look:** deep-space gradient + nebula blobs + 2-layer twinkling starfield; amber sun with pulsing corona;
  planets in teal/coral/violet/sand/ice with faint orbit rings; electric-cyan probe & trail → gold at high chain;
  DOM UI in system font stack, wide-tracked light title "PERIHELION". Pre-rendered radial sprites + 'lighter'.
- **Juice:** launch stretch, pass pop + ring particles, planet pulse, screen shake (decaying), hit-stop 60ms on
  crash, floating score popups, combo color shift, ambient dust. prefers-reduced-motion: no shake/hit-stop,
  fewer particles, static twinkle.
- **Audio (M3):** Web Audio, starts on first gesture; launch whoosh (noise sweep), pass blip (pitch rises with
  chain), close chime, crash (noise + sine drop), soft ambient pad; mute button + M.
- **Best score:** localStorage `perihelion.best` (M4).
- **Debug:** `window.__debug = {state, score, best, chain, mult, lives, planets, probe, aim, fps, frameMs}`.

## Milestones

- **M1 — core slice (22:30–23:25).** Scene renders; planets orbit; drag-aim with preview; launch; gravity,
  collisions, bounds; scoring chain; rough visuals; attract AI demo probes; no console errors.
  *Done when:* a probe can be launched and chain 2+ planets in the browser; AI attract runs unattended. → commit, playtester QA #1.
- **M2 — look and feel (23:45–00:20).** Full art direction: palette, glow sprites, nebula/starfield, trail ribbon,
  typography, styled HUD/title/gameover, planet orbit rings, reduced-motion handling.
  *Done when:* screenshots at 1920×1080 and 390×844 look poster-worthy. → commit, art-director QA #2.
- **M3 — depth and juice (00:20–00:45).** Sound, particles/shake/hit-stop everywhere, escalation, popups,
  near-miss bonus, game-over→attract idle loop, pause.
  *Done when:* every action has feedback; a full run→gameover→attract cycle works. → commit, both QA agents #3/#4.
- **M4 — harden (00:45–01:05).** Resize/phone/touch/keyboard pass, perf trim, console clean, localStorage best,
  reduced-motion check. *Done when:* clean at 390×844 and 1920×1080, no console errors. → commit, final QA #5.
- **Finish (01:40–01:47).** Fix blockers, final summary in JOURNAL.md.

## Cut list (drop first if time runs short)

1. Keyboard aiming (keep Space/M/P).
2. Near-miss "CLOSE" bonus (keep chain scoring).
3. Escalation (adding planets).
4. Ambient pad music (keep SFX).
5. localStorage best score.
6. Pause state (keep hidden-tab pause).