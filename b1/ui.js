// ui.js — DOM head-up display and overlays. Only touches the DOM when a value
// actually changes (no per-frame layout thrash).

const $ = (id) => document.getElementById(id);

export function createUI() {
  const body = document.body;
  const el = {
    score: $('score'), mult: $('mult'), lives: $('lives'),
    toast: $('toast'), od: $('odbanner'), hint: $('hint'),
    title: $('title'), over: $('over'), paused: $('paused'),
    final: $('finalscore'), mute: $('mute'),
  };
  let lastScore = -1, lastMult = -1, lastLives = -1, toastT = 0, hintT = 0, comboLostT = 0;
  let lastState = '';

  function pop(node) {
    node.classList.remove('pop');
    void node.offsetWidth;           // restart the CSS animation
    node.classList.add('pop');
  }

  const UI = {
    setState(state) {
      if (state === lastState) return;
      lastState = state;
      body.dataset.state = state;
      el.title.classList.toggle('hidden', state !== 'attract');
      el.over.classList.toggle('hidden', state !== 'over');
      el.paused.classList.toggle('hidden', state !== 'paused');
      if (state === 'playing') {
        el.hint.classList.add('show');
        hintT = 6;                    // seconds of in-game hint
      } else {
        // attract included: never let a stale play hint linger over the title
        el.hint.classList.remove('show');
        hintT = 0;
      }
    },

    // text only — visibility is handled by setState('over'), which the loop
    // gates until the text is guaranteed correct
    setFinal(score, best, newBest) {
      el.final.textContent = newBest
        ? `SCORE ${score} · NEW BEST`
        : `SCORE ${score} · BEST ${best}`;
    },

    toast(text) {
      el.toast.textContent = text;
      el.toast.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(() => el.toast.classList.remove('show'), 1400);
    },

    setMuted(m) {
      el.mute.classList.toggle('muted', m);
      el.mute.setAttribute('aria-label', m ? 'Unmute sound' : 'Mute sound');
    },

    // a spark expired and the chain broke: flash the multiplier so the loss reads
    comboLost() {
      el.mult.classList.remove('lost');
      void el.mult.offsetWidth;           // restart the CSS animation
      el.mult.classList.add('lost');
      clearTimeout(comboLostT);
      comboLostT = setTimeout(() => el.mult.classList.remove('lost'), 700);
    },

    sync(W, dt) {
      if (W.score !== lastScore) {
        el.score.textContent = W.score;
        if (lastScore >= 0) pop(el.score);
        lastScore = W.score;
      }
      const shownMult = W.od > 0 ? W.mult * 2 : W.mult;
      if (shownMult !== lastMult) {
        el.mult.textContent = '×' + shownMult;
        el.mult.classList.toggle('gold', W.od > 0);
        if (lastMult >= 0 && shownMult > lastMult) pop(el.mult);
        lastMult = shownMult;
      }
      if (W.lives !== lastLives) {
        const dots = el.lives.children;
        for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('off', i >= W.lives);
        lastLives = W.lives;
      }
      el.od.classList.toggle('show', W.od > 0);
      if (hintT > 0) {
        hintT -= dt;
        if (hintT <= 0) el.hint.classList.remove('show');
      }
    },

    resetHUD() {
      lastScore = -1; lastMult = -1; lastLives = -1;
    },
  };

  return UI;
}