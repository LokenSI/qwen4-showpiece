# Craft guide: games and interactive visuals in the browser

Proven techniques. Use what fits your concept; you do not need all of it.

## 1. Structure

- Split code by job, for example `app/main.js` (setup and loop), `app/world.js` (state and rules),
  `app/render.js`, `app/audio.js`, `app/input.js`, `app/ui.css`. Load them as ES modules:
  `<script type="module" src="./main.js"></script>`.
- One state machine for the whole piece: `attract -> playing -> (paused) -> result -> playing ...`. Each state has
  `enter`, `update(dt)`, `render(alpha)` and `exit`. The attract state is a real, good-looking scene, not a menu.
- Keep game state in plain objects, separate from rendering. That makes restart a matter of rebuilding the state.
- Expose a debug object the QA agents can read: `window.__debug = { state, score, fps, entities, ... }`, updated
  every frame. Keep it cheap.

## 2. The loop

```js
const STEP = 1 / 120;                 // fixed simulation step
let acc = 0, last = performance.now();
function frame(now) {
  let dt = Math.min((now - last) / 1000, 0.1);   // clamp: a background tab must not explode the simulation
  last = now; acc += dt;
  while (acc >= STEP) { update(STEP); acc -= STEP; }
  render(acc / STEP);                  // alpha for interpolation if you need it
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

- Fixed-step simulation keeps physics stable at any frame rate; render as often as the screen allows.
- Never use `setInterval` for animation. Never allocate objects every frame in hot loops: reuse them (object pools).
- Pause the simulation when `document.hidden`.

## 3. Screen, size and sharpness

- Fill the window: `html, body { margin: 0; height: 100%; overflow: hidden; }` and a full-size canvas.
- Handle `devicePixelRatio`, capped at 2: canvas size = CSS size x `Math.min(devicePixelRatio, 2)`.
- On `resize`, update canvas size, camera aspect and any layout. Design for both landscape and portrait: scale the
  world to the shorter side, keep important things in a safe central area.
- Use `touch-action: none` on the canvas and `user-select: none` on the page so touch drags do not scroll or select.

## 4. Input

- Use Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`): one code path for mouse, pen and
  touch. Call `canvas.setPointerCapture(e.pointerId)` on down for drags.
- Map keyboard to the same actions (arrows/WASD, Space, Enter, Escape for pause, M for mute).
- Convert pointer positions to world coordinates in one function used everywhere.
- The first input must feel great: respond on the same frame, with visible and audible feedback.

## 5. Juice: what makes it feel alive

- **Easing everywhere.** Nothing moves linearly. Use exponential smoothing for follow motion:
  `x += (target - x) * (1 - Math.exp(-k * dt))`. Use spring or overshoot easing for UI pops.
- **Feedback stack on every hit or success:** a brief scale punch, a flash or glow, particles bursting outward, a
  small screen shake (decaying, a few pixels), a sound, and a number or score that pops.
- **Hit-stop:** freeze the simulation for 40-80 ms on a big impact. It sells weight.
- **Anticipation and follow-through:** squash before a jump, stretch while moving fast, settle after landing.
- **Particles:** many small, short-lived, additive-blended particles with velocity, drag, gravity and fade-out. Pool them.
- **Camera:** gently follow the action with smoothing; small zoom punches on big moments.
- **Ambient life:** slow background motion (drifting particles, gradients, parallax layers) so no frame is ever dead.
- **Escalation:** the piece gets more intense as the player does well: more colour, more particles, faster music.

## 6. Look

- Choose a palette of 3-5 colours plus one accent, and a background that is not flat black or white (a gradient or a
  subtle vignette). Light elements on dark backgrounds glow well; keep contrast for anything the player must read.
- Glow: in Canvas 2D, draw with `globalCompositeOperation = 'lighter'` and pre-rendered radial-gradient sprites
  (`shadowBlur` is slow). In three.js, use `UnrealBloomPass` with `ACESFilmicToneMapping`.
- Typography: one system font stack, for example
  `font-family: ui-sans-serif, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;` Large, few words,
  generous letter spacing for titles. Style all UI yourself; no default buttons.
- Compose every frame: there is a focal point, nothing important is cut off, empty space is intentional.

## 7. three.js (optional)

```html
<script type="importmap">
{ "imports": { "three": "./vendor/three/build/three.module.js",
               "three/addons/": "./vendor/three/examples/jsm/" } }
</script>
<script type="module" src="./main.js"></script>
```

```js
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
```

- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`, `renderer.toneMapping = THREE.ACESFilmicToneMapping`.
- Many similar objects: `InstancedMesh`, one draw call. Particles: `THREE.Points` with a custom `ShaderMaterial` and
  additive blending. Custom looks: `ShaderMaterial` with your own GLSL.
- Keep draw calls under a few hundred. Reuse geometries and materials; `dispose()` what you remove.
- Look in `app/vendor/three/examples/jsm/` for controls, postprocessing passes and helpers before writing your own.

## 8. Sound with Web Audio (optional)

- Create the `AudioContext` on the first user gesture (or `resume()` it then). Before that, stay silent.
- Synthesise: oscillators plus a gain envelope (attack 5 ms, decay 50-300 ms) for blips and hits; filtered noise
  buffers for whooshes and impacts; vary pitch slightly per play so repeats do not grate.
- A soft ambient pad (two detuned oscillators through a low-pass filter) adds a lot. Keep the master volume modest,
  put everything through one master gain, and give it a visible mute toggle (and the M key).

## 9. Performance budget

- Target: well under 16 ms a frame on integrated graphics. Measure with `performance.now()` around update and render
  and show it in `window.__debug`.
- The usual culprits: allocating objects per frame, `shadowBlur`, huge canvases (cap the DPR), too many draw calls,
  reading back pixels (`getImageData`), layout thrashing from touching the DOM every frame.
- Scale effects with the device: if the frame time stays high for a second, reduce particle counts or resolution.

## 10. Testing like a player

- Play it start to finish with playwright-cli: idle for a few seconds, then click, drag, press keys, lose, win, restart.
- Check a phone size (`resize 390 844`) and a large desktop (`resize 1920 1080`). Nothing may be cut off or overlap.
- After every change: `console` shows nothing from your code.
- Look at the screenshots like a stranger scrolling LinkedIn: would you stop?
