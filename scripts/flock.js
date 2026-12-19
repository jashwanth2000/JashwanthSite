// A slowly bending flight path keeps the birds together. Each bird has its own
// depth, wing beat and steering delay, so the flock turns in a wave.
(() => {
  const hero = document.querySelector(".hero");
  const canvas = hero.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const toggle = hero.querySelector(".motion");
  const intro = hero.querySelector(".intro");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = 2 * Math.PI;
  const { sin, cos } = Math;
  const clamp = value => Math.min(1, Math.max(0, value));
  const birds = Array.from({ length: 190 }, (_, i) => ({
    offset: (i * 0.618034 % 1) - 0.5,
    spread: Math.random() + Math.random() + Math.random() - 1.5,
    depth: Math.random() ** 2,
    phase: Math.random() * tau,
    speed: 0.65 + Math.random() * 0.65,
    x: 0, y: 0,
  }));

  let width, height, textWidth, textTop, textBottom, count;
  let time = 0, previous = 0, frame, attraction = 0;
  let target = null;
  let paused = reduced.matches;
  let visible = false;

  // A tapered body and curved wings, with short glides between flaps.
  function drawBird(x, y, size, bank, phase, opacity) {
    const flap = sin(phase) * (0.37 + 0.3 * sin(phase * 0.24));
    const tip = -0.29 + flap;
    const elbow = -0.26 + flap * 0.55;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(size, size);
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.moveTo(0, -0.12);
    ctx.quadraticCurveTo(-0.38, elbow - 0.32, -1, tip - 0.08);
    ctx.quadraticCurveTo(-0.45, elbow - 0.06, -0.08, 0.09);
    ctx.lineTo(0, 0.23);
    ctx.lineTo(0.09, 0.09);
    ctx.quadraticCurveTo(0.45, elbow - 0.15, 1, tip - 0.22);
    ctx.quadraticCurveTo(0.42, elbow - 0.37, 0, -0.12);
    ctx.fill();
    ctx.restore();
  }

  function paint(dt, reset = false) {
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.fillStyle = "#173551";
    const following = target && time - target.time < 5;
    attraction += ((following ? 1 : 0) - attraction) * (1 - Math.exp(-1.35 * dt));
    const centerX = 0.5 + ((target?.x ?? 0.5) - 0.5) * attraction;
    const centerY = 0.63 + ((target?.y ?? 0.63) - 0.63) * attraction;
    const mobile = width < 680;

    for (let i = 0; i < count; i++) {
      const b = birds[i];
      const t = time * b.speed;
      const u = b.offset + 0.038 * sin(t * 0.48 + b.phase);
      const bend = mobile
        ? (i % 3 === 0 ? 0.43 + 0.14 * u : -0.04 - 0.09 * u) + 0.027 * sin(9 * u + time * 0.33)
        : 1.05 * u * u + 0.26 * u + 0.05 * sin(13 * u - time * 0.38);
      const scatter = b.spread * (0.097 + 0.055 * sin(17 * u + time * 0.35));
      const drift = 0.023 * cos(t * 0.65 + b.phase);
      const x = centerX + u * (0.96 - 0.52 * attraction) + 0.036 * sin(time * 0.27);
      const y = centerY - bend * (1 - attraction)
        + scatter * (mobile ? 0.63 : 1) + drift + attraction * 0.07 * sin(u * 12 + time);
      const ease = reset ? 1 : 1 - Math.exp(-dt * (1.35 + b.depth + u));
      b.x += (x - b.x) * ease;
      b.y += (y - b.y) * ease;

      const px = b.x * width;
      const py = b.y * height;
      // Protect the title and its narrower stack of links during a fly-through.
      const halfWidth = py < textTop + (textBottom - textTop) * 0.42 ? textWidth / 2 : 160;
      const clearance = Math.max(Math.abs(px - width / 2) - halfWidth, textTop - py, py - textBottom);
      const focus = clamp((clearance + 6) / 55);
      const size = (2.5 + 8.5 * b.depth) * (mobile ? 0.76 : 1) * (0.57 + 0.43 * focus);
      const opacity = (0.52 + 0.45 * b.depth) * (0.07 + 0.93 * focus);
      const bank = 0.32 * sin(b.phase + t * 0.5) - 0.38 * u;
      drawBird(px, py, size, bank, t * 5.2 + b.phase, opacity);
    }
  }

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    textWidth = intro.offsetWidth;
    textTop = intro.getBoundingClientRect().top - hero.getBoundingClientRect().top;
    textBottom = textTop + intro.offsetHeight;
    count = Math.min(birds.length, Math.max(68, Math.round(width / 8)));
    paint(0, true);
  }

  function animate(now) {
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    time += dt;
    paint(dt);
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !paused) frame = requestAnimationFrame(animate);
    toggle.classList.toggle("paused", paused);
    toggle.title = paused ? "Play birds" : "Pause birds";
    toggle.setAttribute("aria-label", toggle.title);
  }

  function follow(event) {
    if (paused || event.target.closest("button, a")) return;
    const rect = hero.getBoundingClientRect();
    target = { x: event.clientX / width, y: (event.clientY - rect.top) / height, time };
  }

  hero.addEventListener("pointermove", follow, { passive: true });
  hero.addEventListener("pointerdown", follow, { passive: true });
  hero.addEventListener("pointerleave", event => {
    if (target && event.pointerType !== "touch") target.time = -Infinity;
  });
  toggle.addEventListener("click", () => { paused = !paused; sync(); });
  reduced.addEventListener("change", () => { paused = reduced.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  const observer = new ResizeObserver(resize);
  observer.observe(hero);
  observer.observe(intro);
  toggle.hidden = false;
  sync();
})();
