(() => {
  // Set to false for autonomous flight without mouse, pen or touch tracking.
  const FOLLOW_POINTER = false;

  const hero = document.querySelector(".hero");
  const canvas = hero.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const toggle = hero.querySelector(".motion");
  const intro = hero.querySelector(".intro");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { sin, cos, random } = Math;
  const clamp = value => Math.min(1, Math.max(0, value));
  const birds = [];
  let width, height, mobile, restY, textWidth, textTop, textBottom, count;
  let time = 0, previous = 0, frame;
  let paused = reduced.matches;
  let visible = false;

  // A dispersed cloud with softer edges. Each bird circulates independently
  // through its cross-section while waves travel along the flock.
  function createBird() {
    const along = random() * 2 - 1;
    return {
      along,
      radius: Math.sqrt(random() * (1 - along * along)),
      phase: random() * Math.PI * 2,
      orbit: random() * Math.PI * 2,
      speed: 0.14 + random() * 0.18,
      depth: random(),
      beat: 6 + random() * 5,
    };
  }

  // Ease the steering separately from the flight path. A sudden pointer move
  // changes the destination without snapping the flock or flattening its waves.
  const pointer = { x: 0, y: 0, until: 0 };
  const steering = { x: 0, y: 0, pull: 0 };
  function steer(dt) {
    const active = time < pointer.until;
    const ease = 1 - Math.exp(-dt * (active ? 0.72 : 0.45));
    steering.x += ((active ? pointer.x : 0) - steering.x) * ease;
    steering.y += ((active ? pointer.y : 0) - steering.y) * ease;
    steering.pull += (Number(active) - steering.pull) * ease;
  }

  // The shoulders stay raised as the tips sweep down. Each wing tapers
  // separately into the body so the silhouette stays open during a glide.
  function drawBird(x, y, size, bank, flap, opacity) {
    const wing = size * (1 - 0.12 * flap * flap);
    const leftWing = wing * (1 - 0.25 * bank);
    const rightWing = wing * (1 + 0.25 * bank);
    const tip = y - size * (0.46 + 0.49 * flap);
    const shoulder = y - size * (0.67 + 0.29 * flap);
    const tilt = bank * wing;
    const joint = wing * 0.42;
    const edge = size * 0.32;
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.moveTo(x - leftWing, tip - tilt);
    ctx.quadraticCurveTo(x - joint, shoulder - tilt * 0.42, x, y - size * 0.12);
    ctx.quadraticCurveTo(x + joint, shoulder + tilt * 0.42, x + rightWing, tip + tilt);
    ctx.quadraticCurveTo(x + joint, shoulder + tilt * 0.42 + edge, x + size * 0.1, y + size * 0.12);
    ctx.lineTo(x - bank * size * 0.3, y + size * 0.38);
    ctx.lineTo(x - size * 0.1, y + size * 0.12);
    ctx.quadraticCurveTo(x - joint, shoulder - tilt * 0.42 + edge, x - leftWing, tip - tilt);
    ctx.fill();
  }

  function paint() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#263e55";
    const centerX = 0.5 + 0.052 * sin(time * 0.19) + steering.x;
    const centerY = restY + 0.035 * sin(time * 0.24) + steering.y;
    const span = (mobile ? 0.45 : 0.42) + 0.042 * sin(time * 0.32) - steering.pull * 0.055;
    const thickness = (mobile ? 0.19 : 0.2) + 0.03 * cos(time * 0.39) - steering.pull * 0.024;

    for (let i = 0; i < count; i++) {
      const b = birds[i];
      const orbit = time * b.speed + b.orbit;
      const drift = time * (b.speed + 0.12) + b.phase;
      const u = b.along + 0.073 * sin(drift) + 0.021 * cos(orbit * 2);
      const v = b.radius * cos(orbit);
      const z = b.radius * sin(orbit);

      // Local compression travels through the cloud, gathering birds in
      // one part while adjacent parts fan out. No pairwise neighbour search.
      const wave = 4.7 * u - time * 0.51 + z * 0.8;
      const fold = 2.9 * u + time * 0.34 + v * 0.65;
      const sweep = u + 0.084 * sin(wave) + 0.078 * sin(fold + z);
      const bend = -0.098 * sin(fold) + 0.044 * cos(wave + v);
      const spread = thickness * (1 + 0.32 * cos(wave) + 0.17 * sin(fold));
      const x = (centerX + span * sweep + 0.032 * v) * width;
      const y = (centerY + bend + spread * v + 0.022 * sin(drift * 1.6)) * height;
      if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

      const halfWidth = y < textTop + (textBottom - textTop) * 0.45 ? textWidth / 2 : 160;
      const clearance = Math.max(Math.abs(x - width / 2) - halfWidth, textTop - y, y - textBottom);
      const focus = 0.23 + 0.77 * clamp(clearance / (mobile ? 36 : 65));
      const depth = 0.80 * b.depth + 0.20 * (0.5 + z * 0.5);
      const size = 2.65 + 3.8 * depth * depth;
      const bank = 0.32 * sin(wave + orbit * 0.3) + 0.24 * cos(drift);
      const flap = sin(time * b.beat + b.phase);
      drawBird(x, y, size, bank, flap, focus * (0.18 + 0.42 * depth));
    }
  }

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    mobile = width < 680;
    restY = mobile ? 0.62 : 0.57;
    // Bound both pixel work and bird count on large, high-density screens.
    const ratio = Math.min(window.devicePixelRatio, 2, Math.sqrt(4_000_000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    textWidth = intro.offsetWidth;
    textTop = intro.getBoundingClientRect().top - hero.getBoundingClientRect().top;
    textBottom = textTop + intro.offsetHeight;
    // Leave enough clear sky between the larger wings in dense folds.
    count = Math.min(1650, Math.max(340, Math.round(width * height / 780)));
    while (birds.length < count) birds.push(createBird());
    paint();
  }

  function animate(now) {
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    time += dt;
    steer(dt);
    paint();
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden && !paused) frame = requestAnimationFrame(animate);
    toggle.classList.toggle("paused", paused);
    toggle.title = paused ? "Play birds" : "Pause birds";
    toggle.setAttribute("aria-label", toggle.title);
  }

  function follow(event) {
    if (paused || event.target.closest("button, a")) return;
    const rect = hero.getBoundingClientRect();
    pointer.x = (clamp((event.clientX - rect.left) / width) - 0.5) * 0.55;
    pointer.y = (clamp((event.clientY - rect.top) / height) - restY) * 0.62;
    pointer.until = time + 6;
  }

  if (FOLLOW_POINTER) {
    hero.addEventListener("pointermove", follow, { passive: true });
    hero.addEventListener("pointerdown", follow, { passive: true });
    hero.addEventListener("pointerleave", event => {
      if (event.pointerType !== "touch") pointer.until = 0;
    });
  }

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
