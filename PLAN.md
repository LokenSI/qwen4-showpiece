# PLAN — "PULSAR" (one-button orbital dive)

Deadline: 23:03 CET today. Now: ~19:35. Last 25% (no new features) starts ~22:10.

## Concepts considered

### 1. PULSAR — one-button orbital dive  ← CHOSEN
- **Hook:** a glowing mote orbits a pulsing star; hold to dive inward, release to ride outward — thread sparks, dodge shards.
- **Core interaction:** one input (hold / release; mouse, touch, space). Radius eases toward an inner/outer target with
  exponential smoothing, so the first frame of input already moves and it never feels linear.
- **Wow moment:** first spark collect — additive burst, trail flare, pitch-rising chime; then combo → OVERDRIVE mode
  (gold trail, double points, denser sparks) which changes everything.
- **Attract/idle:** an AI ghost mote auto-plays forever behind the title; star pulses, shockwave rings, drifting shards.
- **Biggest technical risk:** game feel — the dive/rise radius tuning must be satisfying in seconds, not minutes.
  Mitigation: fast radial easing (k≈4), generous collect radius, instant feedback stack on every event.

### 2. AURORA LOOM — generative aurora visualiser
- Hook: drag to weave luminous ribbons through a flow field; idle mode auto-weaves.
- Wow: a single stroke blooms into a full-sky aurora. Risk: beautiful but no goal/depth → fails "play for a few minutes".

### 3. PRISM RUN — laser-splitting puzzle
- Hook: rotate prisms to guide a beam into receptors. Wow: chained refractions lighting up.
- Risk: needs authored levels + puzzle UX polish; too much surface area for 3.5 h, weak first-5-seconds hook.

**Why PULSAR wins:** one input = works identically on mouse/touch/keyboard, hooks in 5 s, has real mastery depth
(combo/overdrive/escalation), and every system (trail, particles, pulse, audio) feeds the same "alive" feeling.
Canvas 2D with additive glow sprites: guaranteed 60 fps even on software GL, zero library risk.

## Milestones

- **M0 plan** (19:35–19:50): PLAN.md, JOURNAL.md, git init. *Done when:* files committed.
- **M1 core slice** (→20:45): attract → play → collect/dodge → lives → game over → restart, all in browser, rough look.
  *Done when:* I can play a full run with playwright and `__debug` shows score/state; playtester run started.
- **M2 look & feel** (→21:35): palette (indigo void, amber star, cyan mote, mint sparks, magenta shards), glow sprites,
  star pulse + shockwaves, tapered comet trail, vignette, typography, HUD styling, resize/DPR. *Done when:* screenshots
  are poster-worthy; art-director run.
- **M3 depth & juice** (→22:10): combo multiplier + OVERDRIVE, level escalation, hit-stop + screen shake + flash,
  Web Audio (pad, chimes, thud, arpeggio, mute toggle), best score in localStorage, reduced-motion support, pause.
  *Done when:* both QA agents ran, blockers fixed.
- **M4 harden** (→22:40): phone 390x844 + 1920x1080, touch, keyboard, no console errors/warnings, frame budget,
  edge cases (spam clicks, resize mid-game, tab hidden). *Done when:* final QA round clean.
- **Finish** (→23:00): fix last blockers, re-run QA to confirm, final JOURNAL summary.

## Cut list (drop in this order if time runs short)
1. Pause overlay (Esc) — keep Esc = mute only if needed.
2. Overdrive mode — combo multiplier alone still gives depth.
3. Ambient audio pad (keep SFX).
4. Level-up arpeggio / shockwave rings (keep star pulse).
5. Attract AI ghost → fallback: idle orbit with no avoidance (sparks still spawn, ghost just orbits and collects).