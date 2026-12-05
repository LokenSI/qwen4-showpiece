# JOURNAL

## 19:35 — start
Read BRIEF/GUIDE. Concept chosen: PULSAR, one-button orbital dive (see PLAN.md). Canvas 2D, additive glow.
Milestones M0–M4 with done-when lines and a cut list in PLAN.md. Deadline 23:03; no-new-features after ~22:10.

## 19:38 — M1 core slice done
- All eight app files written; verified end to end in headless Chrome: attract ghost orbits, click/space starts, hold dives (prn 0.94→0.79), release rises, collect +10, shard hit costs a life + flash + combo reset, death → SIGNAL LOST overlay with best score, 0.8s lockout then restart works. Console clean (0 errors/warnings). 60fps under SwiftShader.
- Bug found & fixed: input.js had `return {isDown}` before the keydown/keyup registrations — entire keyboard was dead code. Moved return to end; keyboard hold/pause now verified.
- Next: launch playtester (background), do M2 look & feel while it runs.

## 19:45 — M2 look & feel, code pass (playtester still running)
- Star reworked: two-layer corona (wide faint + tight dense), bigger core, beat halo ring — the old single sprite read as a brown smudge.
- Vignette 0.55→0.62 alpha, nebula blobs +~30% for poster depth.
- Arena boundary tints gold in OVERDRIVE so the mode reads at the frame edges.
- Syntax-checked all modules. Visual verification deferred until playtester releases the shared browser.

## 19:50 — QA round 01 (playtester) + fixes
Verdict FIX, 0 blockers, 4 majors. All four fixed and re-verified in-browser:
- frozen trail on game-over → added W.trailFade (1→0 over ~1.1s after death), ribbon now fades out.
- stale/blank final score ~716ms → text set synchronously in onGameOver (ui.setFinal), overlay reveal
  gated on world.overT > 0.6. Verified correct text at reveal, and no false NEW BEST on a tie/non-best.
- overlay sub washed out by corona → radial scrim on .overlay + brighter shadowed .sub.
- hint/mute collision ≤480px → hint lifted above the mute row (measured no overlap at 390x844, 360x640).
Minors fixed: title clipped at 320px (media query must follow the base rule — specificity), boundary rings
illegible (outer ring alpha up + additive inner ring), contextmenu suppressed mid-game, rAF error boundary,
portrait arenaR w*0.47 + player dot min 3.1px, hold sources tracked per-pointer (stray keyup can't cancel a
held mouse). Nits: NEW BEST captured before best overwrite.
Rejected (journal): "tab-hide pauses but never auto-resumes" — the pause overlay states the resume action
(click / Esc), auto-resume would drop the player back into a live shard field mid-blink. Keeping manual resume.
Deferred to M3 tuning: level-1 harshness, idle-safe radius.

## 20:05 — M3 difficulty tuning + sprite dither
- Level 1 softened: SHARDS_BASE 4→3, start invuln 1.0→1.4s.
- Idle-safety: shards now crawl outward (drift 0.015–0.035 u/s) and recycle at the rim to rand(0.20,0.45)
  away from the player, so no radius stays safe forever. 90s fast-forward: 12 recycles, idle player dies —
  exactly the intent. Level-ups still add 1–2 shards (max 15).
- Corona banding (8-bit gradient contour rings under additive blending): ±1 alpha dither baked into every
  glow sprite at creation (one-time cost). Screenshot confirms smooth corona.
- node --check clean; console 0/0 after reload. Attract shot: qa/shots/03-dither-check.png.
Next: commit, then art-director (first impression gate ≥4/5).

## 20:15 — QA round 02 (art-director) + top-3 polish round
- Art-director round 02 (qa/02-art-director.md): every category 4/5, first impression 4/5 → gate MET (≥4).
  No blockers. Top 3: (1) star is mud under the overlay scrim, (2) three thin vector circles read as debug UI,
  (3) hit is a full-frame pink film, not an impact. Protect-list: ghost comet, beaded trail, dive flare,
  palette/type voice, incandescent play-state star, safe areas, reduced motion, clean console.
- Polish round (not new features, so allowed post-freeze): dropped the global .overlay scrim for a tight
  two-layer .plate bed behind the text column only (bed centre below the wordmark so the star core stays
  un-veiled between the letters); deleted inner+outer boundary rings, outer limit is now a 12-segment
  breathing dust band, the star's beat halo is the single surviving breathing ring; hit re-authored as
  localised impact at the player (danger glow + one expanding shock ring + red edge vignette at
  flash*0.17 ≈ 40% of the old full-frame alpha); star corona boosted in non-playing modes so it reads
  incandescent under overlays; dark text-shadow layer added to h1/h2 (carried in both breathe keyframes —
  a keyframe text-shadow replaces the whole list).
- One iteration: first plate version centred on the star re-created the brown-smudge locally
  (qa/shots/04-plate-attract.png, rejected); fixed by the two-layer bed + hotter corona.
- Verified in browser: attract desktop + phone, frozen hit flash, forced death → over screen.
  qa/shots/04-plate-attract3.png, 04-phone-attract2.png, 04-hit.png, 04-over.png. Console 0/0.
- Note: the thin cyan circle in 04-hit.png is the startGame ignition ring (main.js:58) frozen by my
  hitstop debug trick; in play it expands and fades in ~1 s. Not a bug.
- Next: commit, M4 harden (phone/1920/touch/keyboard/resize/spam/tab-hidden/reduced-motion), final QA round.

## 20:20 — M4 harden done
- Checklist, all verified in headless Chrome, console 0 errors / 0 warnings at every checkpoint:
  - phone 390x844: cold boot, tap-to-start, synthetic touch pointers — hold dives (prn .55→.175), release
    rises (→.433), multi-touch hold tracked per pointer id.
  - keyboard: Space hold/release; KeyM mute both ways; Escape pause, tap resumes.
  - 14-click spam while paused: harmless (first click resumes, by design).
  - resize mid-game 390x844→1920x1080: arena recentres, fps 59 / frameMs 17.3; phone viewport 60 / 16.7.
    Shots qa/shots/05-1080-play.png, 04-phone-attract2.png.
  - tab hidden: visibilitychange auto-pauses (body state "paused"), stays paused on re-show, tap resumes —
    matches the manual-resume decision from QA-01.
  - reduced motion: world.reduced attract renders static pulse / dust band (05-reduced-attract.png), no errors.
- Bug found & fixed: the play hint lingered over the title after returning to attract (setState only cleared
  .show for non-attract states). Now cleared on every non-playing state; lifecycle verified: attract hidden →
  play shows → hides after 6 s → attract hidden.
- M4 done. Next: final QA round — playtester then art-director, one at a time.

## 20:50 — QA-03 fix round (playtester round 03)
- Playtester round 03 (qa/03-playtester.md): Verdict FIX — 0 blockers, 2 majors, 5 minors, 2 nits.
- Major 1 (attract OVERDRIVE leak over the title): fixed — startOD() and the onCollect banner hook are gated
  on W.mode === 'playing' (world.js collect()), mirroring the level toast. Attract ghost now reaches combo 15+
  with od:0 — no gold banner / blown-out corona over the wordmark; star stays incandescent. Verified.
- Major 2 (trail ribbon folds a ~75° crease at the rim in the first second): fixed — soft-rim damping
  (CFG.RIM 0.11, RIM_K 26) bleeds radial speed as the mote nears a bound so it eases into orbit at the rim
  instead of slamming the clamp. Trail is one smooth arc; mote still reaches R_OUT 0.94. Verified.
- Minor (a) losing the combo is invisible: fixed — onComboLost now also calls ui.comboLost(): a red flash +
  shake on the multiplier (#mult.lost + @keyframes multlost; animation off under reduced motion, colour kept).
  Verified on a forced spark expiry: class + animation applied, colour settles to --danger.
- Minor (b) 0.8 s overLock eats a mashing player's first restart tap: fixed — lowered to 0.35 s (main.js
  press()), so "tap to dive again" is actionable as soon as it fades in; the legible-but-dead window is gone.
  Restart verified (over → playing, lives/score reset).
- Minor (c) 320 px subtitle orphaned "dive": fixed — .sub text-wrap: balance + letter-spacing .2em ≤360 px.
  One clean line at 320 px and 375 px. Verified by screenshot.
- Nit (game-over HUD score duplicates the overlay "SCORE n"): fixed — #scorebox opacity 0 in the over state
  (fades out via its existing transition). Verified on the over screen.
- Rejected (d) 390×844 "empty bands": the arena is a width-constrained circle on a tall phone (arenaR =
  w*0.47 ≈ 183 px, render.js:128); the bands carry the HUD/controls and read as intentional breathing room.
  Enlarging risks horizontal clipping/distortion of the circular playfield. Not changed.
- Rejected (e) idling loses all 3 lives in ~30-45 s: anti-camping is deliberate ("hesitation is punished");
  the effective levers (shard drift/recycle) are balance-sensitive and active play is forgiving. 30-45 s still
  yields several informative deaths. Not changed.
- Rejected Nit (ghost trail sweeps the wordmark / "click · tap · space"): the title text is a DOM overlay
  stacked above the canvas, so the trail passes behind the letters and never obscures them; the ghost
  auto-playing behind the title is the intended attract design. Not changed.
- Console 0 errors / 0 warnings throughout. Next: commit, then the art-director confirming pass.

## 21:10 — Polish round: art-director 04 top-3 (commit 6a3e244)
- Fix 1 (ripple reads as drawn, sweeps the type): the per-beat ripple is now a soft radial band — gradient
  stroke with alpha and width falling with radius (`soft` flag on world.ring(), soft branch in render.drawRings) —
  and only spawns in a real run (`W.mode === 'playing'`), so nothing crosses the wordmark or type stack in
  attract/over. The star's beat halo stroke became a soft bloom: a radial-gradient band breathing with the pulse.
  Verified in-play at 1280x720: one soft warm breath expanding from the star, no stacked crisp circles; attract and
  over: the star breathes via corona + halo bloom, type sits on clean navy.
- Fix 2 (phone poster): portrait ≤480px re-composes the title into the dead bands — plate 86vh full-width with no
  dark bed, wordmark in the top band, the star itself as the un-veiled hero mid-frame, `#title .sub { margin-top:
  auto }` pushes subtitle + start prompt into the bottom band. Arena enlargement REJECTED: arenaR is
  width-constrained (w*0.47 ≈ 183 px at 390), so a ~70%-of-height arena would clip the playfield horizontally —
  same basis as the round-03 minor-(d) rejection. Verified 390x844: full poster; tap-to-start still works on phone
  (input listens on window, input.js:24, so plate geometry cannot intercept).
- Fix 3 (flat grey star under overlays): non-playing states keep the in-play incandescent gradient stack; the
  saturating white core sprite that left a grey disc behind the type is gone, replaced by a warm amber corona
  boost under the plate's veil. Verified attract + SIGNAL LOST at 1280x720 and 390x844: warm star behind legible
  type, no disc.
- Protect list intact: beaded tangent-continuous trail, palette discipline, dust-band boundary, localised hit
  impact, hidden HUD score on over, gold OD family. Console 0/0 and fps 60 / frameMs ~16.7 across every shot.
- Next: confirming art-director run (round 05), then the final JOURNAL summary.

## 21:18 — Round-05 fix round (art-director 05 top-3 + OD note)
- Top-3 #1 (crisp level-up circle crossing the wordmark in attract): `levelUp()`'s ring is now inside
  `if (W.mode === 'playing')` (world.js) — attract/over never spawn it; in a real run it stays as crisp
  punctuation with the toast. The attract ghost still levels (level cap 4, extra shards) with no stroke.
- Top-3 #2 (grey star behind the type on desktop): the flat middle dark bed is gone from `#title .plate` and
  `#over .plate` at EVERY viewport. Both hero overlays compose as a full-height poster column: wordmark nudged
  into the upper band (`margin-top: clamp(40px, 14vh, 160px)`), the un-veiled incandescent star as the hero
  mid-frame, sub + start sunk into the bottom band (`margin-top: auto`) over a light bottom-only bed.
  `#paused` keeps its centred bed — a glance, not a poster. Verified 1280x720 attract + SIGNAL LOST: warm
  white-hot core with amber corona behind legible type, no disc, in every state.
- Top-3 #3 (phone over uncomposed; wordmark-to-star gap): the same poster column now covers `#over` on phones
  (86vh portrait column kept so the bottom band clears the mute button); the wordmark nudge closes the gap
  (~200px → ~120px, corona light filling the rest). Verified 390x844 attract + over: real posters both.
- New note (OD muddy tan bubble): the soft per-beat ripple is skipped while `W.od > 0` — the gold corona and
  banner already carry the beat. Verified in-play with od forced: corona + gold trail, no stacked band.
- Cascade gotcha worth remembering: my first placement of the h1/h2 margin-top rule sat BEFORE the base
  `#over h2 { margin: 0 }` — equal specificity, later wins, so the nudge silently never applied to #over
  (caught in the first over screenshot: heading pinned to the top edge). Moved after all base heading rules.
- Rejected: nothing new. Arena enlargement still rejected on its standing basis (arenaR width-constrained,
  w*0.47 at 390px; a taller arena clips the circular playfield) — rounds 03-(d), 04, 05 all considered it.
- Watch item carried, unchanged: trail goes sparse-dotted at high rim speed (round-05 note, not a regression).
- Console 0 errors / 0 warnings and fps 60 across every shot this round. Next: art-director round 06
  confirming run, then the final JOURNAL summary.

## 21:28 — Round-06 fix round (art-director 06 top-3 + first-impression note)
- Art-director 06 verdict FIX, first impression 4/5, Finish held at 3 by the ripple class on the play screen.
- Top-3 #1 (tan tree-rings: soft beat ripple stacking on the corona, 4 of 8 play frames): all three of the
  report's suggested remedies applied together. (a) The soft band is now invisible inside the corona plateau:
  a smoothstep fade-in across rn 0.5→0.64 in render.js's soft branch, so light only exists outside the star's
  own glow (plateau ≈0.5–0.59 arenaR). (b) Stagger guard in world.js: a breath spawns only if no other soft
  ring is live — the ~2.4 s ripple life outlasted the 1.15–2.3 s beat period, which was the stacking mechanism.
  (c) Tint is the star's own warm white light (`breath: rgba(255,226,178,)`) instead of dust-coloured amber,
  alpha raised to 1.4 so the band reads as light leaving the star. Verified: four sampled play frames show a
  clean incandescent star, no concentric bands; a forced-beat capture at rn 0.64 shows exactly one soft warm
  band just outside the corona plateau. No mud, no drawn circle, breath preserved.
- Top-3 #2 (paused bed smudges the star; dim life dots on over posters): `#paused .plate` joined the
  no-veil poster rule (bottom-band bed only); new `body[data-state="over"] #topright { opacity: 0 }` fades
  the three life dots on the over posters. Verified 1280x720: PAUSED top band + resume line bottom over an
  un-veiled star; SIGNAL LOST poster with no leftover HUD furniture.
- Top-3 #3 (~210 px navy island between star and score row on phone over): portrait `#over .plate` height
  74vh pulls the score band up under the star; verified 390x844 — title band, star, score band now read as
  one poster rhythm, score row clear of the mute button.
- First-impression note (hook promise 12 px dim type): `.sub` raised to clamp(13px, 1.7vw, 17px) in #b6c4e2.
  Verified on phone attract: "a one-button orbital dive" legible at a glance.
- Rejected: arena enlargement (standing basis — arenaR is width-constrained, w*0.47 at 390px; a taller arena
  clips the circular playfield; rounds 03, 04, 05, 06 all considered it) and corona restructure ("diffuse
  blob without namesake pulse structure" — the pulse IS the beat system; re-authoring the corona gradient in
  the last hour is risk without rehearsal, and the breath band now gives the star its visible pulse structure).
- Console 0 errors / 0 warnings across play, pause, over, attract, desktop and phone. Next: confirming
  art-director round 07, then the final JOURNAL summary.

## 22:00 — QA round 07 (art-director, confirming) + its top-3 fixed
- Art-director 07 (qa/07-art-director.md): Verdict PASS — 0 blockers, 0 majors; first impression 4/5 → **QA gate
  met** (playtester 03: 0 blockers; art-director 07: PASS, 4/5). All three round-06 fixes confirmed landed;
  protect list intact (231-frame attract log: 0 gold rings, 0 soft breath outside a real run).
- Top-3 #1 (breath reads as a grey bubble rim with a dark moat, 4 of 12 play frames): all four prescribed
  remedies applied together. Band widened 0.028+0.05k → 0.06+0.09k arenaR; fade-in moved later, rn 0.5→0.64
  becomes 0.62→0.80 (smoothstep); peak alpha cut via spawn alpha 1.4→0.85 AND the soft falloff softened from
  k² to k^1.5 (k^1.5 peaks ≈0.10 vs old ≈0.22 — k² with the later fade would have peaked ≈0.05, invisible);
  tint cyan-white rgba(206,236,255,) — warm white desaturates to grey over navy and read as drawn geometry.
  Verified with frozen-ring captures at rn 0.78 (pulse peak and trough) and rn 0.92 (outer fade): one soft
  cyan-white wash, diffuse edges, no rim, no moat, no stacking.
- Top-3 #2 (namesake pulse invisible on the attract poster): pulse amplitude raised across the whole stack at
  once — coreR, corona radius (0.5+0.08·pulse), both corona sprite alphas (0.38+0.18·pulse / 0.46+0.26·pulse),
  haloR (2.25+0.65·pulse) and the halo gradient alpha (0.04+0.1·pulse) — so radius, brightness and bloom swing
  together. Breath stays gated to a real run. Verified with frozen peak/trough pairs (shots/08-pulse-*): the
  swing reads at a glance; peak corona does not blow out.
- Top-3 #3 (phone poster islands): portrait plates pulled in — #title/#paused 86vh→76vh, #over 74vh→68vh — and
  the heading nudge re-scaled in a portrait override placed AFTER the base nudge rule (same specificity, later
  wins): clamp(30px,10vh,120px) instead of clamp(40px,14vh,160px). Verified 390×844: attract void ≈190–225px →
  ≈140px star-to-sub, over island 150–250px → ≈120px (desktop rhythm); wordmark holds ≈85–100px clearance to the
  faint corona; score row and hint clear of the mute button.
- Finish residual accepted, not fixed: transient world sprites behind poster type (a shard in the SIGNAL LOST
  gap, a spark behind a glyph in 12a/12b). The DOM type stacks above the canvas and the sprites drift through;
  it is not one of the top 3 and re-authoring attract spawn geometry at the deadline is risk without rehearsal.
  Recorded as a known limitation in the final summary.
- Desktop regression (1280×720 over + attract) and console 0 errors / 0 warnings after reload: clean.
- Next: confirming art-director round 08 launched 21:58; fix-or-reject its findings, then the final summary.

## 22:10 — QA round 08 (art-director, confirming): PASS, first impression 5/5 — gate cleared with margin
- Verdict PASS, 0 blockers, 0 majors. Scores: first impression 5, cohesion 5, motion 5, feel 4, finish 4,
  originality 5. All three round-07 fixes confirmed: breath = diffuse cyan-white wash in 4 gated captures (no rim,
  no moat, no stacking); attract pulse objectively measured (200 samples / 20 s at the star: clean ~2.0 s sine,
  luminance 179–292, ±25 % swing); phone posters composed except the weakest remaining seam. Protect list
  re-verified intact: 200-sample ring log 0 soft / 0 gold outside a real run, gold OD one family with breath muted,
  HUD hidden on over, reduced-motion static pulse at 60 fps, resize mid-play clean, console 0/0 after reload AND
  after a full attract→play→pause→over→restart cycle.
- Minor #1 (~190 px navy seam between corona and subtitle on the phone attract poster): fixed as the report
  suggested — lift the type band. Portrait plate block gains `#title .plate, #paused .plate { padding-bottom:
  clamp(48px, 9vh, 96px) }`, placed after the base plate rule (same specificity, later wins). The auto-margin band
  rides ~76 px up under the star while the wordmark keeps its 10vh nudge, so no corona clearance is lost. Verified
  390×844: attract seam ≈190 px → ≈90 px (shots/13a), paused band rides with it (13c), all three portrait posters
  on one rhythm; desktop unchanged (13d); console 0/0.
- Minor #3 (magenta muted-slash on a calm control): fixed — `#mute.muted .slash` stroke var(--danger) → #cfe8ff
  (cyan-white, the breath family); the magenta/danger family stays with threats. Verified muted on phone (13b) and
  on the paused poster (13c). Reload returns the default unmuted state.
- Minor #2 (transient sprites hug the hero star on posters): rejected, recorded as a known limitation — same call
  as the round-07 residual. Re-authoring attract spawn geometry inside the freeze window is risk without rehearsal;
  the sprites drift behind DOM type and the plate bed keeps the type legible. The report frames it as "if ever
  revisited", and it is not a blocker or major.
- Nits taken as-is: breath near-invisible on some desktop frames — that is the safe side of the round-07 complaint
  and re-raising alpha risks the rim read returning; the roundest-element nit (max-radius breath ring) accepted as
  edge light.
- Next: confirming art-director round 09 on the two CSS fixes, then the final JOURNAL summary.

## 22:17 — QA round 09 (art-director, confirming): PASS, first impression 5/5 — gate closed, project done
- Verdict PASS, 0 blockers, 0 majors. Scores: first impression 5, cohesion 5, motion 5, feel 4, finish 4,
  originality 5. Both round-08 fixes landed and measured, not just seen: plate padding-bottom computes 75.96px at
  844h, attract seam ≈85px against the ≈90px wordmark-to-corona gap (one rhythm), the paused plate carries the
  fix, and the portrait block does not leak to 1280×720; muted slash computes rgb(207,232,255) and reads calm at
  7× on both viewports. Protect list spot-check intact; console 0 errors / 0 warnings after reload AND after a
  full attract→play→pause→over→restart cycle incl. three forced star dives.
- Remaining items, all optional, all closed with reasons — no code changes this round:
  1. Transient sprites hugging the desktop poster type (carried from 08 minor #2): re-rejected, same call as
     22:10 — re-authoring attract spawn geometry inside the freeze window is risk without rehearsal; sprites drift
     behind DOM type and the plate bed keeps type legible; the report frames it "if ever revisited". Recorded as a
     known limitation below.
  2. Phone attract footer now the emptiest zone (~175px): accepted as-is — the report's own fix-1 note reads the
     freed space as "an intentional footer zone, not a seam". A best-score line would add poster text (brief:
     little text) and seating the star lower would move verified play-field geometry inside the freeze window.
  3. #over band ≈37px lower than the attract/paused band on phone: rejected — the 68vh over-plate height IS the
     round-07 fix that pulled the score row up and closed the over island; aligning it to 76vh would push the
     score row back down into that island. Only visible flipping between posters; the report marks it optional.
- Gate met and closed: playtester 03 (0 blockers) + art-director 08 and 09 (PASS, first impression 5/5). No
  round 10: zero code changed since the 09 confirmation and the freeze window forbids churn.

## Final summary

**PULSAR — a one-button orbital dive.** A glowing mote orbits a pulsing star in a navy void. Hold to dive inward,
release to ride outward: thread the mint sparks for combo and multiplier, dodge the magenta shards (three lives),
and at combo ≥15 trigger OVERDRIVE — eight seconds of gold, double points, denser sparks. One level per twelve
sparks; the star beats on a fixed period and the whole system breathes with it. No text walls, no menus beyond
one button: attract mode shows an AI ghost auto-playing behind the title until you dive.

**How to play:** click / tap / Space — hold to dive, release to rise. Esc pauses. M (or the speaker button)
mutes. After a run, tap to dive again. Best score persists in localStorage; sound is Web Audio only and starts
after your first gesture. `prefers-reduced-motion` swaps the pulse for a static glow.

**What the last QA round said (art-director 09, 22:17):** PASS — 0 blockers, 0 majors; first impression 5/5,
cohesion 5, motion 5, feel 4, finish 4, originality 5; console 0/0 after reload and a full state cycle. The
playtester gate (round 03, 0 blockers) and the art-director gate (rounds 08 and 09, first impression 5/5) are both
met. Feel and finish sit at 4 by the director's own notes: the hit-impact window is uncapturable at screenshot
cadence (code-gated only), and the phone footer / over-band offsets are accepted as-is above.

**Known limitations:**
- Trail goes sparse-dotted at very high rim speed (watch item from rounds 05/07): only visible in OD frames,
  reads as speed beading rather than breakage; left as-is.
- Transient world sprites can drift behind the poster type on title/over screens (rounds 07/08/09 minor): DOM type
  stacks above the canvas and the plate bed keeps type legible; re-authoring attract spawn geometry was rejected
  as freeze-window risk.
- Phone portrait letterboxes the arena (width-constrained by design): posters re-compose for it, play field is
  smaller than desktop; the attract footer and the ≈37px over-band offset are accepted as intentional.
- Headless software-WebGL frames run lower than a real GPU; 60 fps was verified via frame timing, not wall-clock.
- Mute state is in-memory only (not persisted): a reload returns to unmuted by design.
- Three.js 0.187 remains vendored per the brief but is unused — the piece is canvas 2D by choice.
