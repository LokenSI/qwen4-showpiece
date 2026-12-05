# Playtest 01 – M1 core slice

Verdict: FIX

The core loop works and is genuinely playable. Hold-to-dive and release-to-rise both move the mote visibly
(prn 0.55 → 0.17 in ~0.6s, clamped hard at 0.17 / 0.94); collect awards points and pops the HUD; hit costs a life
with flash + shake + hitstop; three hits end the run; restart resets cleanly across 4 cycles; best persists; pause
(Esc/P/tab-hide) truly freezes the sim; mute works. Spam clicks, right/middle click, drag-off-canvas release, rapid
tap-tapping and mid-game resize across 390x844 / 1920x1080 / 1280x720 all behave. **0 console errors, 0 warnings.**

## Blockers
- none.

## Major
1. **The player trail freezes on the game-over screen and stays there forever.** Play ~5s so the trail fills, then
   die and wait: `world.trail.length` stays 105 and the head stays at x=-0.6826 at 0s, 6s and 17s after death, while
   shards keep drifting and the star keeps pulsing — a cyan ribbon sits permanently across the result screen. Cause:
   `world.js` `W.update` returns early for `mode === 'over'` without ageing the trail, and `render.js` `drawTrail`
   derives alpha from array *index* (`Math.pow(k,1.7)*0.5`) so it never fades. `drawPlayer` bails on 'over',
   `drawTrail` does not. – qa/shots/01-frozen-trail.png and 01-frozen-trail-6s.png (identical, 6s apart)
2. **The game-over score line is wrong for ~716ms, and blank on the first death of a session.** Score something, die,
   watch `#finalscore`. Per-frame DOM sampling of a real death with score 10930: the overlay is unhidden at ms 25
   reading "SCORE 0 · BEST 4242" (the *previous* run), stays wrong until ms 741, then snaps to "SCORE 10930 · NEW BEST".
   `setState('over')` shows the overlay immediately but `showOver()` runs on a 700ms `setTimeout` in `main.js`;
   `index.html` ships `<p id="finalscore" class="sub"></p>` empty, so the first death shows a blank line.
3. **Overlay sub-text is drawn on top of the star's brightest region.** `#finalscore` measures 319x23 at y=375..398,
   centred at x=640 — its vertical centre is 27px from the star's centre, inside the amber corona (sprite radius
   162-181px), in `--dim #8ea3c9` at 17px. In 01-frozen-trail-6s.png "BEST" is visibly washed out. Same for the pause
   overlay (01-hidden-paused.png) and the title's subtitle.
4. **The in-game hint collides with the mute button at phone widths.** `getBoundingClientRect()` during play:
   390x844 (the brief's stated phone size) → hint x63..327, mute x326..370, **1px overlap, 0px gap**; 360x640 → 16px
   overlap; 320x700 → 36px overlap (text runs under the button); 414x896 → 11px gap, fine.
   – qa/shots/01-phone-hint-collision.png, 01-360-hint-collision.png

## Minor
- `#title h1` is a fixed 342px wide (`letter-spacing:.44em` at the 52px clamp floor): at 320px it measures l=-11
  r=331, clipped both sides. Fits at 360px (9..351) and 390px (24..366). – 01-320-title-clip.png
- Playfield limits are barely legible. The outer boundary is `rgba(140,170,230,0.05)` — a pixel scan along the centre
  row measures its luminance at 20.6 against a 13 background. The inner bound (R_IN=0.17 → 55px at 720p) is **never
  drawn at all** and sits inside the corona; the only ring near it is the breathing beat halo at ~72px.
  – 01-bare-arena2.png, 01-inner-parked.png, 01-outer-parked.png
- Doing nothing is risk-free. 45s parked at prn=0.94 without pressing: **0 hits, 3 lives intact, score 0**. Shards
  spawn at `baseRn = rand(0.24, 0.92)` with `bAmp ≤ 0.028`, so they rarely reach the outer edge. Safe, but the
  difficulty never engages for a player who never learns the control.
- At 390x844 the arena is a 352px circle (arenaR=176) in an 844px-tall window — ~42% of the height, ~240px of dead
  space above and below, and the mote is a ~5px dot. – 01-phone-hint-collision.png
- No `contextmenu` preventDefault: right-click mid-game opens the browser menu (the mute button is correctly excluded).
- No error boundary: `frame()` ends with a bare `requestAnimationFrame(frame)`, so one thrown exception kills the loop
  permanently. I saw exactly that once when render.js was saved mid-test.
- Tab-hide pauses but never auto-resumes on return; defensible, the overlay says what to do.
- Level 1 feels harsh: 3 sparks with 9-14s life, and I lost 2 of 3 lives in ~15s of ordinary sweeping.

## Nits
- `keyup` on Space/W/ArrowUp calls `release()` unconditionally, so tapping Space cancels a held mouse button.
- Tying your best prints "NEW BEST" (`score >= best` is evaluated after `die()` already set `best = score`).

## Could not test
Audio (headless Chrome is silent — read audio.js, no console errors), real touch input (no touch emulation),
`prefers-reduced-motion` (not toggled), and overdrive/levels beyond passing through them. The 716ms stale-score
window is too fast to screenshot — CLI latency exceeds it — so Major 2 is proven by per-frame sampling instead.

## What a first-time user experiences in the first 10 seconds
A title screen over a slow-rotating starfield with an AI ghost already playing behind it, so the attract mode reads
as "this is a game, here's what it looks like", and "click · tap · space" is unmistakable. Starting is instant and
the hold/release control is legible from the first dive: the mote visibly plunges toward the star and floats back out.
The weak spot is immediately after death, where the result screen arrives with a stale score, a washed-out score line
and a frozen cyan ribbon stuck across it.

## Frames per second (software rendering): 61
(61 during play, 61 in attract at 1280x720; `__debug` reports fps 60, frameMs 16.67.)