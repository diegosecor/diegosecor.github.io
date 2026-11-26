(() => {
  const canvas = document.querySelector('.geometry-field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const page = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palette = [
    [0, 50, 200],
    [128, 78, 115],
    [255, 105, 30],
  ];

  let width = 0;
  let height = 0;
  let headerBottom = 0;
  let dpr = 1;
  let baseGlyphs = [];
  let activeGlyphs = [];
  let lastPointer = null;
  let animationFrame = null;
  const fieldSeed = Math.floor(Math.random() * 4294967296);
  let seed = fieldSeed;
  let heldWave = null;

  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const mixColor = (t) => {
    const scaled = Math.max(0, Math.min(1, t)) * (palette.length - 1);
    const index = Math.min(palette.length - 2, Math.floor(scaled));
    const local = scaled - index;
    return palette[index].map((channel, i) =>
      Math.round(channel + (palette[index + 1][i] - channel) * local)
    );
  };

  const createBaseField = () => {
    baseGlyphs = [];
    seed = fieldSeed;
    const spacing = Math.max(32, Math.min(54, width / 26));
    const cols = Math.ceil(width / spacing) + 2;
    const rows = Math.ceil(height / spacing) + 2;
    const attractors = Array.from({ length: 4 }, () => ({
      x: width * (0.12 + random() * 0.76),
      y: height * (0.12 + random() * 0.76),
    }));
    const maxDistance = Math.hypot(width, height) * 0.36;

    for (let col = -1; col < cols; col += 1) {
      for (let row = -1; row < rows; row += 1) {
        const x = col * spacing + (random() - 0.5) * spacing * 0.38;
        const y = row * spacing + (random() - 0.5) * spacing * 0.38;
        const nearest = Math.min(...attractors.map((point) => Math.hypot(x - point.x, y - point.y)));
        const factor = Math.max(0, Math.min(1, nearest / maxDistance + (random() - 0.5) * 0.3));
        for (let layer = 0; layer < 3; layer += 1) {
        const radius = Math.max(0.8, 2 + Math.pow(factor, 1.75) * 25 + (random() - 0.5) * 12);
        baseGlyphs.push({
          x,
          y,
          radius,
          rotation: random() * Math.PI,
          cut: 0.28 + random() * 0.44,
          reverseArc: random() < 0.5,
          color: mixColor(random()),
          alpha: (0.025 + factor * 0.035) * Math.pow(Math.max(0, Math.min(1, y / height)), 1.4),
        });
        }
      }
    }
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    headerBottom = Math.ceil(document.querySelector('.top-bar').getBoundingClientRect().bottom);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createBaseField();
    if (animationFrame) cancelAnimationFrame(animationFrame);
    draw();
  };

  const drawGlyph = (glyph, life = 1) => {
    const { x, y, radius, rotation, cut, color, alpha } = glyph;
    const opacity = alpha * life;
    if (opacity <= 0.001 || radius <= 0.2) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${opacity})`;
    ctx.lineWidth = Math.max(0.65, Math.min(2.2, radius * 0.055));
    ctx.lineCap = 'round';

    ctx.beginPath();
    const intersectionAngle = Math.acos(cut * 2 - 1);
    ctx.arc(0, 0, radius, -intersectionAngle, intersectionAngle, glyph.reverseArc);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-radius, 0);
    ctx.lineTo(radius, 0);
    const chordX = radius * (cut * 2 - 1);
    const chordHalf = Math.sqrt(Math.max(0, radius * radius - chordX * chordX));
    ctx.moveTo(chordX, -chordHalf);
    ctx.lineTo(chordX, chordHalf);
    ctx.stroke();
    ctx.restore();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, headerBottom, width, Math.max(0, height - headerBottom));
    ctx.clip();
    baseGlyphs.forEach((glyph) => drawGlyph(glyph));

    const now = performance.now();
    if (heldWave) {
      heldWave.glyphs.forEach((glyph) => {
        glyph.created = now;
        glyph.radius = glyph.initialRadius * (1 + 2.8 * (1 - Math.exp(-(now - heldWave.started) / 1400)));
      });
    }
    activeGlyphs = activeGlyphs.filter((glyph) => now - glyph.created < glyph.duration);
    activeGlyphs.forEach((glyph) => {
      const age = (now - glyph.created) / glyph.duration;
      const life = Math.pow(1 - age, 1.4);
      drawGlyph({ ...glyph, radius: glyph.radius * (0.82 + age * 0.28) }, life);
    });

    ctx.restore();
    if (activeGlyphs.length) {
      animationFrame = requestAnimationFrame(draw);
    } else {
      animationFrame = null;
    }
  };

  const spawn = (x, y, speed) => {
    if (reduceMotion || y < headerBottom) return [];
    const intensity = Math.min(1, speed / 2.2);
    const count = 3;
    const maxRadius = 18 + Math.pow(intensity, 1.65) * 110;
    const colorOffset = Math.floor(Math.random() * palette.length);

    for (let i = 0; i < count; i += 1) {
      activeGlyphs.push({
        x,
        y,
        radius: Math.max(3, maxRadius * (0.25 + Math.random() * 0.75)),
        rotation: Math.random() * Math.PI,
        cut: 0.18 + Math.random() * 0.64,
        reverseArc: Math.random() < 0.5,
        color: mixColor(((i + colorOffset) % palette.length + Math.random()) / palette.length),
        alpha: 0.65 + intensity * 0.25,
        created: performance.now(),
        duration: 1100 + Math.random() * 1200,
      });
    }

    if (activeGlyphs.length > 140) activeGlyphs.splice(0, activeGlyphs.length - 140);
    if (!animationFrame) animationFrame = requestAnimationFrame(draw);
    return activeGlyphs.slice(-count);
  };

  const handlePointer = (event) => {
    if (heldWave) return;
    const current = { x: event.clientX, y: event.clientY, time: performance.now() };
    if (!lastPointer) {
      lastPointer = current;
      return;
    }

    const distance = Math.hypot(current.x - lastPointer.x, current.y - lastPointer.y);
    const elapsed = Math.max(8, current.time - lastPointer.time);
    const speed = distance / elapsed;
    if (distance > 2) {
      spawn(current.x, current.y, speed);
      page.classList.add('has-interacted');
    }
    lastPointer = current;
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', handlePointer, { passive: true });
  const releaseWave = () => {
    if (heldWave) heldWave.glyphs.forEach((glyph) => { glyph.created = performance.now(); });
    heldWave = null;
    lastPointer = null;
  };
  window.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('a, button') || reduceMotion) return;
    releaseWave();
    const glyphs = spawn(event.clientX, event.clientY, 2.2);
    glyphs.forEach((glyph) => {
      glyph.duration = 4200;
      glyph.initialRadius = glyph.radius;
    });
    heldWave = { glyphs, started: performance.now() };
    page.classList.add('has-interacted');
  }, { passive: true });
  window.addEventListener('pointerup', releaseWave, { passive: true });
  window.addEventListener('pointercancel', releaseWave, { passive: true });
  window.addEventListener('blur', releaseWave);
  window.addEventListener('pointerleave', () => { lastPointer = null; });
  resize();
})();
