# PLAN — "PULSAR" (one-button orbital dive)

Deadline: 23:03 CET today. Last 25% (no new features) starts ~22:10.

Status (22:17): DONE. M0–M4 + three polish rounds complete. QA gate closed: playtester 03 (0 blockers),
art-director 08 and 09 (PASS, first impression 5/5, 0 blockers/majors). Round-08 minors #1/#3 fixed + verified,
#2 rejected with reason; round-09's three optional items all closed with reasons, no code changed (JOURNAL 22:17).
Final summary at the end of JOURNAL.md.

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

- **M0 plan** — DONE 19:38 (first commit, see `git log`).
- **M1 core slice** — DONE 19:38 (68df61c). Playtester round 01 run on it.
- **M2 look & feel** — DONE 19:45 code, verified 20:00. Art-director round 02 running at 20:05.
- **M3 depth & juice** — DONE 20:05 (c4dd096): combo/OD, levels, hit-stop/shake/flash, Web Audio + mute, best score,
  reduced motion, pause; plus QA-01 fixes and difficulty tuning (3 shards + rim-recycling drift at level 1).
- **M4 harden** — DONE 20:45 (59b4c16): phone 390x844 + 1920x1080, touch, keyboard, resize mid-game, tab hidden,
  reduced motion, spam clicks all verified; console 0/0, fps 60. Final QA round: playtester 03 (0 blockers,
  2 majors → fixed in 401a108), art-director 04 (PASS, first impression 4/5).
- **Polish round** — DONE 21:08 (6a3e244): art-director 04 top-3 as polish only — soft light-band ripple spawning
  only in a real run, portrait-phone title re-composed as a poster, incandescent star kept under overlays.
  Protect list (trail, palette, dust band, localised hit, hidden HUD score, gold OD) re-verified intact.
- **Polish round 2** — DONE 21:18: art-director 05 top-3 + OD note — level-up ring gated to playing, hero
  overlays re-composed as un-veiled posters at every viewport (desktop + phone, #title and #over), soft beat
  ripple skipped in OD. Round-05 watch item (sparse trail at high rim speed) carried, not a regression.
- **Finish** (→23:00): art-director 07 + 08 confirming passes (gate cleared, first impression 5/5); round-08
  minors #1/#3 fixed + verified (22:10), #2 rejected with reason; art-director 09 confirming PASS (5/5, 0
  blockers) closed the gate with its three optional items closed by reason (22:17); final JOURNAL summary written.

## Cut list (drop in this order if time runs short)
1. Pause overlay (Esc) — keep Esc = mute only if needed.
2. Overdrive mode — combo multiplier alone still gives depth.
3. Ambient audio pad (keep SFX).
4. Level-up arpeggio / shockwave rings (keep star pulse).
5. Attract AI ghost → fallback: idle orbit with no avoidance (sparks still spawn, ghost just orbits and collects).