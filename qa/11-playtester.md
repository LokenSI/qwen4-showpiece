# Playtest 11 – confirmation round (attract demo, portrait rescale, hint-leak fix)
Verdict: SHIP

## Blockers
- None. Console across the entire session (two page loads, full run, retries, resizes, reload): 0 errors, 0 warnings.

## Major
- None.

## Minor
- Game-over panel: the sun's corona sits directly behind the small "SCORE" label; still readable, but a touch more scrim behind that label would be safer (qa/shots/11-gameover.png).
- Mid-run crash hint ("BURNED · BEND THE ARC AROUND THE FLAME", qa/shots/11-wide.png) is correct behavior, noted only because it is the "lost probe" family of hints; the fresh-run opening hint is the aiming one (below), so the leak fix holds.

## What a first-time user experiences in the first 10 seconds
Title screen over a live attract demo: an AI probe holds its aim at the launcher, fires, arcs past a planet and earns a muted "+100" popup (qa/shots/11-firstload.png, 11-5s.png); title, tagline and "click or press space" are legible and nothing piles up. After 32 s untouched the attract mode is unchanged, still animating, no drift or residue (11-idle32.png).

## Frames per second (software rendering): 61

## Verified this round
- Attract demo: held aim + launch + score popups visible; click-to-start AND space-to-start both work from title (state attract→playing, 3 probes).
- Mouse run: drag from launcher shows dotted preview with impact X (11-m-aim.png), release launches, grazes scored 0→100→400 with HUD score/probes/mult responding; game-over panel shows RUN OVER / SCORE 400 / BEST 400 (11-gameover.png); click retries into a clean run.
- Keyboard run: arrows adjust aim with preview, "arrows aim · space fires" hint, Space fires (11-kb-aim.png).
- Opening hint of a fresh run read from the DOM: "drag to aim · release to fly" — aiming family, not a lost-probe hint (hint-leak fix confirmed).
- P pauses, Esc resumes; mute button toggles muted true→false on two clicks.
- Sizes: 390x844 mid-run composition good, launcher reachable, drag-fire works on phone size (11-phone-aim.png); 768x1024 and 1920x1080 sanity ok; back to 1280x720 no breakage.
- Idle 32 s in attract after reload: intact, fps 60 internal.
- Note for future QA tooling: this playwright-cli build's `click`/`mousedown`/`mouseup` accept only a `[button]` argument, no coordinates — a "click didn't start the game" during this session was my tooling error, not a game bug; retested correctly and it works.