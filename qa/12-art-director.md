# Art direction 12 – closing look at the shipped build

Round 12 · cold open 0/1/3 s, 30 s attract window, played run (aim, graze, crash), pause, game-over,
390×844 title + mid-run, 1280×720, 1920×1080, prefers-reduced-motion. Console: 0 messages all session.
Evidence `qa/shots/12-*`. Nothing edited by the judge.

## Verdict / first impression: 4 / 5 — holds, one notch short of shareable
The cold open is confident and alive: crisp letterspaced wordmark, incandescent sun with its anamorphic
streak at the optical centre, orbiting planets, a breathing launcher and a cyan CTA that never wavers
(12-01/02/03). What keeps it from 5 is what the first five seconds *say*: they sell mood, not the fantasy.
In a 30 s untouched window I saw orbits, one aim preview and one probe flight but no graze ring or score
popup, so a scroller is shown a pretty system, not the chain payoff that is the whole game (12-0a-*). And
the world occasionally draws through the lockup — a faint probe trail crosses the wordmark at 1 s (12-02),
the attract aim's crash × sits on the tagline line at 22 s (12-0a-attract-29439), and under reduced motion a
frozen untapered trail scratches across "HELION" (12-12-rm-title). Small, but on the first thing a viewer
sees, it reads as a scratch on an otherwise clean poster.

## Scores (1-5)
- First impression 4 – alive, cohesive, legible CTA at every size; payoff hidden behind interaction and lockup crossings keep it off 5.
- Cohesion 5 – one palette everywhere (navy ground, amber sun, cyan type, gold score, planet hues), one type voice, one glow language.
- Motion 4 – orbits drift, trails taper, launcher breathes, charge ring builds; attract cadence is slow and the RM frame leaves a frozen trail artifact.
- Feel 4 – aim preview pays exactly what it promises (dotted arc + gold charge ring + graze ring + "+100", 12-06-aim); crash/burn hints teach (12-06b, 12-10); HUD responds; audio unverifiable headless.
- Finish 4 – nothing cut off at 390/1280/1920; pause dims world+HUD together (12-07); game-over fully legible (12-08) though its small "SCORE" label still rides the sun bloom; world-over-lockup crossings and the RM trail are the blemishes.
- Originality 4 – a gravity-chain fantasy with a living system behind the wordmark; not a generic demo.

## Regressions vs round 10's protect list
None. Sun incandescence + streak on every screen; CTA scrim subtlety; aim preview holding to its crash ×/graze
markers (now upgraded with the "+100" promise); pause dimming world and HUD together; crash settling to clean
navy with a teaching hint; phone lockup trimmed of dead sky and launcher in the thumb zone (12-09/09b); zero
console messages. Portrait sun now sits at x≈220/390, near optical centre — the round-10 nudge landed.

## Top 3 changes with the most impact
1. Keep world content out of the lockup band: fade probe trails, attract aim markers and popups as they enter
   the top ~25% of the viewport (or lift the lockup onto its own soft radial scrim). A trail or × crossing the
   wordmark is the one thing that makes a pristine poster look like a bug.
2. Schedule the attract payoff, don't hope for it: guarantee one demo graze with ring + score popup inside the
   first ~10 s of every load, so the first five seconds and the first thirty show the chain fantasy, not just orbits.
3. Give the game-over "SCORE" label its own legibility: a micro-scrim plate behind label+value, or nudge the panel
   so the sun bloom falls between "RUN OVER" and "BEST" instead of directly behind the smallest type (12-08).

## Anything broken
Nothing functional. Zero console messages across load, play, pause, resize, reload and reduced-motion.
Two finish blemishes, both cosmetic: world lines crossing the title lockup (above, #1) and the frozen reduced-
motion trail across the wordmark (12-12-rm-title) — same fix family. Note for tooling: this playwright-cli
build's `click`/`mousedown`/`mouseup` take no coordinates; that is a tooling quirk, not a game bug.

## Things to protect
Sun incandescence + anamorphic streak on every screen; the CTA's subtlety over a live world; the aim preview's
honest promise (arc → ring/× → "+100" → paid score); pause dimming world and HUD together; crash settling to
clean navy with a teaching hint; the trimmed phone lockup and thumb-zone launcher; zero console noise.