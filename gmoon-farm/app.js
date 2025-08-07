(() => {
  const $ = sel => document.querySelector(sel);
  const pointsEl = $('#points');
  const cowBtn = $('#cowBtn');
  const bucketFill = $('#bucketFill');
  const muteBtn = $('#muteBtn');
  const tooltip = $('#tooltip');
  const resetLink = $('#resetLink');

  const LS_POINTS = 'gmoon_points';
  const LS_MUTED  = 'gmoon_muted';
  const LS_SEEN   = 'gmoon_seen';

  let state = {
    points: parseInt(localStorage.getItem(LS_POINTS) || '0', 10),
    muted: localStorage.getItem(LS_MUTED) === '1',
  };

  updateCounter();
  updateMuteIcon();

  if (!localStorage.getItem(LS_SEEN)) {
    tooltip.classList.add('show');
    setTimeout(() => tooltip.classList.remove('show'), 3500);
    localStorage.setItem(LS_SEEN, '1');
  }

  let lastTime = 0;
  const MIN_MS = 80;
  let touchId = null;

  const clickCow = (x, y) => {
    const now = performance.now();
    if (now - lastTime < MIN_MS) return;
    lastTime = now;

    state.points += 1;
    localStorage.setItem(LS_POINTS, String(state.points));

    updateCounter();
    pulseCow();
    particle(x, y, '+1');
    bucketTick();
    soundTick();

    if (state.points % 20 === 0) moo();
    if (state.points % 100 === 0) confettiBurst(x, y);

    syncPoints(state.points);
  };

  cowBtn.addEventListener('click', (e) => {
    const rect = cowBtn.getBoundingClientRect();
    const x = e.clientX || (rect.left + rect.width/2);
    const y = e.clientY || (rect.top + rect.height/2);
    clickCow(x, y);
  });

  cowBtn.addEventListener('touchstart', (e) => {
    if (touchId !== null) return;
    const t = e.changedTouches[0];
    touchId = t.identifier;
    clickCow(t.clientX, t.clientY);
  }, {passive: true});

  cowBtn.addEventListener('touchend', () => { touchId = null; });

  cowBtn.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      const rect = cowBtn.getBoundingClientRect();
      clickCow(rect.left + rect.width/2, rect.top + rect.height/2);
    }
  });

  muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    localStorage.setItem(LS_MUTED, state.muted ? '1' : '0');
    updateMuteIcon();
  });

  resetLink.addEventListener('click', async (e) => {
    e.preventDefault();
    if (!confirm('Reset your gmoon points to 0?')) return;
    state.points = 0;
    localStorage.setItem(LS_POINTS, '0');
    updateCounter();
    bucketFill.style.height = '0%';
    try { await fetch('/api/reset', { method: 'POST' }); } catch {}
  });

  function updateCounter() { pointsEl.textContent = state.points; }
  function updateMuteIcon() {
    muteBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    muteBtn.textContent = state.muted ? '🔇' : '🔊';
  }
  function pulseCow() { cowBtn.classList.add('clicked'); setTimeout(() => cowBtn.classList.remove('clicked'), 120); }
  function particle(x, y, text) {
    const el = document.createElement('div');
    el.className = 'particle';
    el.style.left = (x + (Math.random()*10-5)) + 'px';
    el.style.top  = (y + (Math.random()*10-5)) + 'px';
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 650);
  }
  function bucketTick() { const h = (state.points % 20) / 20 * 100; bucketFill.style.height = h + '%'; }

  let audioCtx;
  function ensureAudio() { if (!audioCtx) { const Ctx = window.AudioContext || window.webkitAudioContext; if (Ctx) audioCtx = new Ctx(); } }
  function beep(freq = 880, dur = 0.06) {
    if (state.muted) return; ensureAudio(); if (!audioCtx) return;
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  }
  function milkSplash() { beep(1320, 0.05); }
  function moo() { beep(220, 0.2); setTimeout(()=>beep(180,0.22), 80); }
  function soundTick() { milkSplash(); }

  function confettiBurst(x, y, n = 24) {
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 80;
      c.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
      c.style.setProperty('--sy', Math.sin(angle) * dist + 'px');
      c.style.setProperty('--h', Math.floor(Math.random()*360));
      c.style.left = x + 'px'; c.style.top  = y + 'px';
      document.body.appendChild(c);
      setTimeout(()=>c.remove(), 950);
    }
  }

  async function syncPoints(total) {
    try {
      await fetch('/api/points', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: 1, total })
      });
    } catch {}
  }
})();
