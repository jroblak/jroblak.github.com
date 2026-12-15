// The ribbon is soft enough to draw at low resolution. CSS adds fine grain.
(() => {
  const canvas = document.getElementById('ribbon');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const image = ctx.createImageData(width, height);
  const pixels = image.data;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Project the pointer onto the ribbon's two diagonal axes.
  const desktop = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)');
  let targetBend = 0, targetTwist = 0, pull = 0, turn = 0;
  function release() {
    targetBend = targetTwist = 0;
  }
  window.addEventListener('pointermove', event => {
    if (reduced.matches || !desktop.matches || event.pointerType !== 'mouse') return;
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    targetBend = (x + y) * .016;
    targetTwist = (x - y) * .023;
  });
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
  desktop.addEventListener('change', release);

  // Work in diagonal slices. Each pixel in a slice shares the same curvature,
  // signed width and brightness. A change of sign flips the lit edge over.
  const count = 1024;
  const slices = new Float32Array(count * 3);
  const bell = x => x * x > 9 ? 0 : Math.exp(-x * x);

  function draw(time) {
    const phase = time * Math.PI / 10;
    const bend = .11 + .021 * Math.cos(phase) - pull;
    const twist = .045 * Math.sin(phase) - turn;
    const breadth = .164 + .025 * Math.cos(phase + 1);
    for (let i = 0; i < slices.length; i += 3) {
      const u = i / slices.length;
      const wave = Math.sin((u - .04 + twist) * Math.PI / .84);
      slices[i] = .024 - bend * wave + .009 * Math.sin(8 * u + phase);
      slices[i + 1] = breadth * wave;
      slices[i + 2] = .5 + .5 * bell((u - .49) * 2.8);
    }

    for (let y = 0, p = 0; y < height; y++) {
      const v = y / height;
      for (let x = 0; x < width; x++) {
        const u = x / width;
        const i = Math.floor((u + 1 - v) * .5 * count) * 3;
        const d = (u + v - 1) * .5 - slices[i];
        const span = slices[i + 1];
        const size = Math.abs(span);
        const light = slices[i + 2];
        const face = bell((d - .47 * span) / (.014 + .48 * size));
        const rim = bell((d + .15 * span) / (.013 + .135 * size)) * Math.min(1, size * 18);
        const seam = bell(d / (.009 + .14 * size));
        const glow = bell(d / (.049 + size));

        // A muted copper fold with a lighter amber edge.
        const copper = 76 * face + 14 * glow;
        const amber = 52 * seam + 54 * rim;
        pixels[p++] = 12 + light * (copper + amber);
        pixels[p++] = 15 + light * (.39 * copper + .67 * amber);
        pixels[p++] = 17 + light * (.11 * copper + .36 * amber);
        pixels[p++] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  let frame, previous, elapsed = 0;
  function tick(now) {
    if (now - previous >= 40) {
      const dt = Math.min(now - previous, 100);
      const ease = 1 - Math.exp(-dt / 250);
      pull += (targetBend - pull) * ease;
      turn += (targetTwist - turn) * ease;
      elapsed += dt;
      previous = now;
      draw(elapsed / 1000);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    release();
    pull = turn = 0;
    if (document.hidden) return;
    draw(elapsed / 1000);
    previous = performance.now();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
