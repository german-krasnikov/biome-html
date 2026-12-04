(() => {
  const canvas = document.getElementById("fireflies");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tau = Math.PI * 2;
  const trailLength = 6;
  const trailInterval = 0.045;
  const palette = [
    { halo: "158,225,129", trail: "#b9ed91", core: "#efffc5" },
    { halo: "216,228,109", trail: "#dde87c", core: "#fff8bf" },
    { halo: "136,219,169", trail: "#a1e6bf", core: "#dbffe8" },
  ];
  const sprites = palette.map(({ halo }) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const paint = sprite.getContext("2d");
    const gradient = paint.createRadialGradient(24, 24, 0, 24, 24, 24);
    gradient.addColorStop(0, `rgba(${halo},0.73)`);
    gradient.addColorStop(0.18, `rgba(${halo},0.38)`);
    gradient.addColorStop(0.48, `rgba(${halo},0.10)`);
    gradient.addColorStop(1, `rgba(${halo},0)`);
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, 48, 48);
    return sprite;
  });

  // Each group follows the same wind field, with a different home and rhythm.
  const groups = [
    { edge: -1, y: 0.23, weight: 0.19, phase: 0.0 },
    { edge: 1, y: 0.37, weight: 0.23, phase: 1.4 },
    { edge: -1, y: 0.73, weight: 0.22, phase: 2.8 },
    { edge: 1, y: 0.81, weight: 0.22, phase: 4.1 },
    { edge: 0, y: 0.29, weight: 0.14, phase: 5.2 },
  ];
  const random = (min, max) => min + Math.random() * (max - min);
  let flies = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let time = 0;
  let trailTime = 0;

  function groupPosition(group) {
    const phase = group.phase;
    const gutter = Math.max(25, (width - 1120) / 2);
    const edgeX = Math.min(gutter * 0.52, width * 0.18);
    const sway = group.edge ? Math.min(42, edgeX * 0.47) : width * 0.25;
    const homeX = group.edge === -1 ? edgeX : width - edgeX;
    group.x = (group.edge ? homeX : width * 0.5) + Math.sin(time * 0.23 + phase) * sway;
    group.centerY = height * group.y + Math.sin(time * 0.31 + phase) * Math.min(90, height * 0.13);
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const count = Math.min(125, Math.max(43, Math.round(width * height / 14500)));
    flies = [];
    for (const group of groups) {
      groupPosition(group);
      const spread = group.edge ? Math.max(14, Math.min(85, width * 0.06)) : width * 0.22;
      for (let i = 0; i < Math.round(count * group.weight); i++) {
        const x = group.x + random(-spread, spread);
        const y = group.centerY + random(-0.15, 0.15) * height;
        flies.push({
          x, y, vx: random(-14, 14), vy: random(-14, 14), group,
          offsetX: (x - group.x) * 0.8, offsetY: (y - group.centerY) * 0.8,
          radius: random(0.65, 1.55), glow: random(5, 11),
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

      const wind = fly.y * 0.008 - fly.x * 0.004 + time * 0.52;
      const gust = Math.sin(time * 0.63 + fly.group.phase);
      const flutter = time * fly.frequency + fly.phase;
      const targetX = Math.cos(wind) * (27 + gust * 12) + Math.cos(flutter) * 11;
      const targetY = Math.sin(wind * 1.23 + 1) * 31 + Math.sin(flutter * 1.3) * 12;
      const homeX = fly.group.x + fly.offsetX;
      const homeY = fly.group.centerY + fly.offsetY;
      fly.vx += (targetX + (homeX - fly.x) * 0.46 - fly.vx) * dt * 1.4;
      fly.vy += (targetY + (homeY - fly.y) * 0.38 - fly.vy) * dt * 1.4;
      fly.x += fly.vx * dt;
      fly.y += fly.vy * dt;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (const fly of flies) {
      const { x, y, radius, glow, color } = fly;
      const pulse = 0.5 + 0.5 * Math.sin(time * fly.frequency + fly.phase);
      const opacity = 0.21 + pulse ** 2 * 0.7;
      ctx.strokeStyle = palette[color].trail;
      let fromX = x;
      let fromY = y;
      for (let i = 0; i < fly.samples; i++) {
        const index = ((fly.head - i + trailLength) % trailLength) * 2;
        const toX = fly.trail[index];
        const toY = fly.trail[index + 1];
        const taper = 1 - i / trailLength;
        ctx.globalAlpha = opacity * taper ** 2 * 0.55;
        ctx.lineWidth = Math.max(0.3, radius * taper);
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.stroke();
        fromX = toX;
        fromY = toY;
      }
      ctx.globalAlpha = opacity * 0.85;
      ctx.drawImage(sprites[color], x - glow, y - glow, glow * 2, glow * 2);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = palette[color].core;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    update(dt);
    draw();
    frame = window.requestAnimationFrame(tick);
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
