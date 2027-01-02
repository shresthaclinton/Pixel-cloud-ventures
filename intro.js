(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  // Links to a section (index.html#...) skip the intro.
  if (location.hash) { intro.remove(); dispatchEvent(new Event('introdone')); return; }

  const img = intro.querySelector('img');
  const root = document.documentElement;
  const DURATION = 1400; // dissolve length in ms
  let started = false, touchY = null;

  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  root.classList.add('intro-lock');

  const finish = () => {
    intro.remove();
    dispatchEvent(new Event('introdone'));
    root.classList.remove('intro-lock');
    removeEventListener('wheel', onWheel);
    removeEventListener('keydown', onKey);
  };

  function dissolve() {
    if (started) return;
    if (!img.complete || !img.naturalWidth) { finish(); return; }
    started = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      intro.style.transition = 'opacity .3s';
      intro.style.opacity = 0;
      setTimeout(finish, 300);
      return;
    }

    // Copy the white screen and logo onto a canvas, then break it into squares.
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.ceil(intro.clientWidth * dpr), H = Math.ceil(intro.clientHeight * dpr);
    const box = img.getBoundingClientRect();
    const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const w = img.naturalWidth * scale, h = img.naturalHeight * scale;

    const source = document.createElement('canvas');
    const canvas = document.createElement('canvas');
    source.width = canvas.width = W;
    source.height = canvas.height = H;
    const s = source.getContext('2d');
    s.fillStyle = '#fff';
    s.fillRect(0, 0, W, H);
    s.drawImage(img, (box.left + (box.width - w) / 2) * dpr, (box.top + (box.height - h) / 2) * dpr, w * dpr, h * dpr);

    const ctx = canvas.getContext('2d');
    const size = Math.round((innerWidth < 600 ? 10 : 16) * dpr);
    const tiles = [];
    for (let y = 0; y < H; y += size) {
      for (let x = 0; x < W; x += size) {
        // Squares leave from the bottom first, with some randomness.
        tiles.push({ x, y, delay: (1 - y / H) * 0.35 + Math.random() * 0.35, drift: (Math.random() - 0.5) * size * 4 });
      }
    }

    ctx.drawImage(source, 0, 0);
    intro.appendChild(canvas);
    intro.classList.add('dissolving');

    const start = performance.now();
    (function frame(now) {
      const t = Math.max(0, Math.min((now - start) / DURATION, 1));
      ctx.clearRect(0, 0, W, H);
      for (const p of tiles) {
        const k = Math.max(0, Math.min((t - p.delay) / 0.3, 1));
        if (k === 1) continue;
        const d = size * (1 - k);
        ctx.globalAlpha = 1 - k;
        ctx.drawImage(source, p.x, p.y, size, size,
          p.x + p.drift * k + (size - d) / 2, p.y - size * 5 * k * k + (size - d) / 2, d, d);
      }
      ctx.globalAlpha = 1;
      if (t < 1) requestAnimationFrame(frame); else finish();
    })(start);
  }

  function onWheel(e) { if (e.deltaY > 0) dissolve(); }
  function onKey(e) {
    if (['ArrowDown', 'PageDown', ' ', 'Enter', 'Escape', 'Tab'].includes(e.key)) {
      if (e.key !== 'Tab') e.preventDefault();
      dissolve();
    }
  }
  addEventListener('wheel', onWheel, { passive: true });
  addEventListener('keydown', onKey);
  intro.addEventListener('click', dissolve);
  intro.addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
  intro.addEventListener('touchmove', e => {
    if (touchY !== null && touchY - e.touches[0].clientY > 20) dissolve();
  }, { passive: true });
})();
