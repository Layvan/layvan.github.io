// The live trail: the watch's own scene layers and walk cycles, drawn the way the
// watch draws them (wear/app FaceRenderer.kt): 225 art pixels, a step every 130 ms,
// the ground at walking pace, the back trees at 0.4x and the far hills at 0.15x.
(function () {
  const canvas = document.getElementById('trail');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const BEAT = 130, PACE = 5, BOB = [0, 1, 0, 0, 1, 0], SHADOW = [7, 11, 13, 13, 11, 7];
  const WALKERS = ['rowan-wayfarer', 'isolde-wonderland-finished', 'kofi-inca-finished', 'mei-dented-helm', 'wren-meadowlark',
    'tobias-emberknight-finished', 'nadia-silkroad-finished', 'magnus-carpathian-finished', 'sienna-nautilus-finished',
    'anselm-ferryman', 'agnes-hearthknit', 'osric-roadwarden'];
  const cache = {};
  const img = (src) => cache[src] || (cache[src] = Object.assign(new Image(), { src }));
  let biome = 'forest', walker = WALKERS[0];
  const layers = (b) => ['sky', 'far', 'back', 'ground', 'front'].map((l) => img(`media/scene/${b}_${l}.png`));
  WALKERS.forEach((w) => img(`media/walkers/${w}.png`));
  ['forest', 'dusk', 'snow', 'desert', 'meadow'].forEach(layers);

  const trailY = (x) => Math.round(161 + 2.5 * Math.sin(x * 0.045 + 0.4));
  function strip(im, offset) {
    if (!im.complete || !im.width) return;
    const o = ((Math.floor(offset) % im.width) + im.width) % im.width;
    ctx.drawImage(im, -o, 0);
    ctx.drawImage(im, im.width - o, 0);
  }
  const flies = Array.from({ length: 9 }, (_, i) => ({ x: 12 + ((i * 53) % 200), y: 120 + ((i * 37) % 30), p: i * 1.7 }));
  let start = performance.now();
  function frame(now) {
    const t = now - start;
    const beats = t / BEAT;
    const walked = beats * PACE;
    const [sky, far, back, ground, front] = layers(biome);
    ctx.clearRect(0, 0, 225, 225);
    if (sky.complete) ctx.drawImage(sky, 0, 0);
    strip(far, walked * 0.15);
    strip(back, walked * 0.4);
    if (biome === 'forest' || biome === 'dusk' || biome === 'meadow' || biome === 'desert') {
      for (const f of flies) {
        const on = 0.5 + 0.5 * Math.sin(t / 500 + f.p);
        const x = Math.round(f.x + 4 * Math.sin(t / 1400 + f.p)), y = Math.round(f.y + 3 * Math.cos(t / 1100 + f.p));
        ctx.fillStyle = `rgba(255,238,140,${on})`; ctx.fillRect(x, y, 1, 1);
        ctx.fillStyle = `rgba(255,220,110,${on * 0.35})`; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
      }
    }
    strip(ground, walked);
    if (front.complete) ctx.drawImage(front, 0, 0);
    if (biome === 'snow') {
      ctx.fillStyle = 'rgba(236,244,252,.9)';
      for (let i = 0; i < 40; i++) {
        const x0 = (i * 97) % 225, sp = 6 + (i % 7) * 1.4;
        ctx.fillRect(Math.round(x0 + Math.sin(t / 1000 + i) * 3), Math.round((i * 53 + t / 1000 * sp) % 225), 1, 1);
      }
    }
    const wx = 101, feet = trailY(wx) + 1, i = Math.floor(beats) % 6;
    ctx.fillStyle = 'rgba(24,15,8,.28)';
    SHADOW.forEach((half, row) => ctx.fillRect(wx - (half >> 1) - 2, feet - 2 + row, half + 4, 1));
    const sheet = img(`media/walkers/${walker}.png`);
    if (sheet.complete) ctx.drawImage(sheet, i * 60, 0, 60, 65, wx - 30, feet - 61 + BOB[i], 60, 65);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  document.querySelectorAll('[data-walker]').forEach((b) => b.addEventListener('click', () => {
    walker = b.dataset.walker;
    document.querySelectorAll('[data-walker]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  document.querySelectorAll('[data-biome]').forEach((b) => b.addEventListener('click', () => {
    biome = b.dataset.biome;
    document.querySelectorAll('[data-biome]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
})();
