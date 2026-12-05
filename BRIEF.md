# Brief: build a showpiece

Build an original, highly dynamic, interactive browser experience: a small game or an interactive visualisation.
It will be shown to tech professionals on LinkedIn, and it should be the kind of thing people stop scrolling for, play
with for a few minutes and send to a colleague with "look at this".

You choose the concept, the theme, the look and the technology (plain Canvas 2D, WebGL, three.js, Web Audio).
Choose one strong idea and make it deep and polished rather than wide and shallow.

## What "impressive" means here

1. **Alive before anyone touches it.** On load, within a second, something beautiful is already moving: an attract or
   idle mode that looks great on its own. A person who never clicks still sees something worth watching.
   It must stay that way when left alone for minutes: the attract mode may not drift into a degraded state, show
   gameplay-only UI, or pile up effects. This is what a screen recording of the piece will show.
2. **Hooks in five seconds.** It is obvious what to do (one short hint at most), and the first input gets an immediate,
   satisfying response. The signature visual must look right from the very first second of play, not only once
   things have settled.
3. **Feels great.** Every input gets feedback: easing, particles, light, sound, small camera moves, impact. Motion is
   smooth and physical, never stiff or linear.
4. **Has depth.** There is something to discover or master after the first minute: a goal, a rising challenge,
   emergent behaviour, a surprising interaction, a mode that changes everything.
5. **Looks finished.** One cohesive palette and art direction, considered typography, no debug look, no default
   browser widgets, no placeholder art. Every screenshot of it could be a poster.
6. **Runs well.** 60 frames per second on a mid-range laptop with integrated graphics, in current Chrome.

## Hard rules

- **Original.** Do not recreate an existing game, its characters, levels, art or name, even renamed. Genres and
  familiar mechanics are fine. No brands, logos, real people or real company names.
- **Honest.** No invented statistics, quotes, awards or claims anywhere in the piece.
- **Little text.** A title, a one-line hint, and in-game numbers (score, level) at most. No paragraphs.
- **Self-contained.** Everything lives in `app/`, with `app/index.html` as the entry. It is served as static files
  (`http://localhost:8000/` here) and must load nothing from outside `app/`: no CDNs, no web fonts from the internet,
  no network requests. Use system font stacks that end in a generic family.
- **Libraries.** Only what is already in `app/vendor/` (three.js 0.187 and its addons; see GUIDE.md for the import
  map). If you do not use it, leave it in place anyway.
- **Robust.** No console errors or warnings caused by your code. Works at any window size, from a phone (390x844) to
  a large desktop (1920x1080), with mouse, touch and keyboard. Handles resize without breaking.
- **Sound** (optional but encouraged): generated with Web Audio only, starts only after the first user gesture, and
  has a visible mute toggle.
- **Respect `prefers-reduced-motion`**: calmer motion, no flashing, still fully usable.
- **No storage** beyond `localStorage` for a best score or settings (optional).

## Delivery

The finished piece is `app/index.html` plus any `.js`, `.css` or other files you create inside `app/`. Keep the code
readable and split into files where it helps. When you finish, `JOURNAL.md` ends with a short final summary: what the
piece is, how to play it, what the last QA round said, and known limitations.
