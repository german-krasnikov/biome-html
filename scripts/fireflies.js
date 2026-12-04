(() => {
  const canvas = document.getElementById("fireflies");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const trailLength = 4;
  const trailInterval = 0.085;
  const palette = [
    { halo: "177,253,119", trail: "#d2ff9f", core: "#f7ffd8" },
    { halo: "252,237,113", trail: "#f8ef91", core: "#fffbd0" },
    { halo: "114,247,173", trail: "#b6ffd5", core: "#dbffe8" },
  ];
  const sprites = palette.map(({ halo }) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const paint = sprite.getContext("2d");
    const gradient = paint.createRadialGradient(24, 24, 0, 24, 24, 24);
    gradient.addColorStop(0, `rgba(${halo},0.95)`);
    gradient.addColorStop(0.20, `rgba(${halo},0.58)`);
    gradient.addColorStop(0.52, `rgba(${halo},0.17)`);
    gradient.addColorStop(1, `rgba(${halo},0)`);
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 48, 48);
    return sprite;
  });

  // Stagger the flocks so sweeps overlap without crossing the whole page.
  const groups = [
    { edge: -1, y: 0.19, count: 25, phase: 0.0, speed: 0.75 },
    { edge: 1, y: 0.25, count: 23, phase: 1.4, speed: 0.82 },
    { edge: -1, y: 0.51, count: 17, phase: 2.8, speed: 1.05 },
    { edge: 1, y: 0.56, count: 18, phase: 4.1, speed: 0.96 },
    { edge: -1, y: 0.82, count: 26, phase: 5.2, speed: 0.67 },
    { edge: 1, y: 0.85, count: 24, phase: 0.9, speed: 0.73 },
    { edge: 0, y: 0.14, count: 15, phase: 3.2, speed: 0.51 },
    { edge: 0, y: 0.91, count: 10, phase: 1.3, speed: 0.57 },
  ];
  const random = (min, max) => min + Math.random() * (max - min);
  let flies = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let time = 0;
  let trailTime = 0;
  let narrow = false;
  let gutter = 0;

  function groupPosition(group) {
    const cycle = time * group.speed + group.phase;
    const edgeX = Math.min(gutter * 0.55, width * 0.20);
    const sway = group.edge ? edgeX * 0.52 : width * 0.22;
    const homeX = group.edge < 0 ? edgeX : width - edgeX;
    group.x = (group.edge ? homeX : width * 0.5)
      + Math.sin(cycle) * sway + Math.sin(cycle * 0.64 + group.phase) * sway * 0.22;
    const verticalSweep = Math.min(148, height * (Math.min(group.y, 1 - group.y) - 0.04));
    group.centerY = height * group.y + Math.sin(cycle * 0.83 + 0.9) * verticalSweep;
    group.lean = Math.cos(cycle + 0.6);
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    narrow = width < 700;
    gutter = Math.max(narrow ? 32 : 52, (width - 1120) / 2);
    const scale = Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const density = Math.max(0.52, Math.min(1.7, width * height / 850000));
    flies = [];
    for (const group of groups) {
      groupPosition(group);
      const spread = group.edge ? Math.min(gutter * 0.49, 100) : width * 0.24;
      const length = Math.min(112, height * 0.14);
      const count = Math.round(group.count * density);
      for (let i = 0; i < count; i++) {
        const angle = random(0, tau);
        const distance = Math.sqrt(Math.random());
        const offsetX = Math.cos(angle) * spread * distance;
        const offsetY = Math.sin(angle) * length * distance;
        flies.push({
          x: group.x + offsetX, y: group.centerY + offsetY,
          vx: 0, vy: 0, group, offsetX, offsetY,
          radius: random(0.85, 1.95), glow: random(8, 15),
          color: Math.floor(random(0, palette.length)),
          phase: random(0, tau), frequency: random(0.65, 2.1),
          trail: new Float32Array(trailLength * 2), head: 0, samples: 0,
        });
      }
    }
    draw();
  }

  function update(dt) {
    time += dt;
    trailTime += dt;
    const sampleTrail = trailTime >= trailInterval;
    if (sampleTrail) trailTime %= trailInterval;
    for (const group of groups) groupPosition(group);

    for (const fly of flies) {
      if (sampleTrail) {
        fly.head = (fly.head + 1) % trailLength;
        fly.trail[fly.head * 2] = fly.x;
        fly.trail[fly.head * 2 + 1] = fly.y;
        fly.samples = Math.min(trailLength, fly.samples + 1);
      }

      const { group, offsetX, offsetY } = fly;
      const wave = time * 1.5 + group.phase + offsetY * 0.028;
      const flutter = time * fly.frequency + fly.phase;
      const homeX = group.x + offsetX + offsetY * group.lean * (narrow ? 0.13 : 0.34);
      const homeY = group.centerY + offsetY * (0.84 + 0.16 * group.lean);
      const targetX = (homeX - fly.x) * 2.5 + Math.cos(wave) * 18 + Math.cos(flutter) * 9;
      const targetY = (homeY - fly.y) * 2.5 + Math.sin(wave) * 34 + Math.sin(flutter * 1.3) * 10;
      fly.vx += (targetX - fly.vx) * dt * 3.2;
      fly.vy += (targetY - fly.vy) * dt * 3.2;
      fly.x += fly.vx * dt;
      fly.y += fly.vy * dt;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (const fly of flies) {
      const { x, y, radius, glow, color } = fly;
      if (x < -glow || x > width + glow || y < -glow || y > height + glow) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * fly.frequency + fly.phase);
      const opacity = 0.42 + pulse ** 2 * 0.58;
      ctx.strokeStyle = palette[color].trail;
      let fromX = x;
      let fromY = y;
      for (let i = 0; i < fly.samples; i++) {
        const index = ((fly.head - i + trailLength) % trailLength) * 2;
        const toX = fly.trail[index];
        const toY = fly.trail[index + 1];
        const taper = 1 - i / trailLength;
        ctx.globalAlpha = opacity * taper ** 1.5 * 0.82;
        ctx.lineWidth = Math.max(0.45, radius * taper * 1.25);
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();
        fromX = toX;
        fromY = toY;
      }
      ctx.globalAlpha = opacity;
      ctx.drawImage(sprites[color], x - glow, y - glow, glow * 2, glow * 2);
      ctx.fillStyle = palette[color].core;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    frame = window.requestAnimationFrame(tick);
    if (narrow && lastTime && now - lastTime < 30) return;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    update(dt);
    draw();
  }

  function syncMotion() {
    window.cancelAnimationFrame(frame);
    lastTime = 0;
    if (document.hidden) return;
    if (reducedMotion.matches) {
      for (const fly of flies) fly.samples = 0;
      draw();
    } else {
      frame = window.requestAnimationFrame(tick);
    }
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", syncMotion);
  reducedMotion.addEventListener("change", syncMotion);
  resize();
  syncMotion();
})();
