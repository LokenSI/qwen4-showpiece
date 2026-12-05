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
