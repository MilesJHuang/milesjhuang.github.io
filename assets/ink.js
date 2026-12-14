(() => {
  const ending = document.querySelector(".ink-ending");
  const dots = ending.querySelector(".dots");
  const baseline = ending.querySelector(".baseline");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const brush = canvas.getContext("2d");
  if (!brush) return;
  canvas.setAttribute("aria-hidden", "true");
  ending.append(canvas);
  canvas.hidden = true;
  let grains, size, frame, last, px, py, expiry;

  // Rebuild from the actual typeset baseline on each gesture, including after a resize.
  function prepare() {
    const line = ending.getBoundingClientRect();
    const punctuation = dots.getBoundingClientRect();
    const word = ending.querySelector("em").getBoundingClientRect();
    size = parseFloat(getComputedStyle(ending).fontSize);
    const pad = 1.6 * size;
    const density = Math.min(devicePixelRatio, 2.5);
    const width = Math.ceil(line.width + 2 * pad);
    const height = Math.ceil(line.height + 2 * pad);
    canvas.width = width * density;
    canvas.height = height * density;
    Object.assign(canvas.style, { width: width + "px", height: height + "px", left: -pad + "px", top: -pad + "px" });
    brush.setTransform(density, 0, 0, density, density * pad, density * pad);
    grains = [];
    function seed(x, y, r, dot) {
      const angle = Math.random() * Math.PI * 2;
      grains.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, r, dot, ax: Math.cos(angle), ay: Math.sin(angle) });
    }
    for (let i = 0; i < 82; i++) {
      const t = i / 81;
      const x = t * (word.width - 3);
      const y = word.bottom - line.top + size * (.1 - t * .087 + Math.random() * .023);
      seed(x, y, (.011 + Math.sin(Math.PI * t) * .017) * size, false);
    }
    const bottom = baseline.getBoundingClientRect().top - line.top;
    for (let i = 0; i < 6; i++) {
      const x = punctuation.left - line.left + (i + .5) * punctuation.width / 6;
      for (let j = 0; j < 7; j++) {
        const a = j * Math.PI / 3;
        const ring = j === 6 ? 0 : size * .031;
        seed(x + ring * Math.cos(a), bottom - .047 * size + ring * Math.sin(a), .022 * size, true);
      }
    }
    canvas.hidden = false;
    ending.toggleAttribute("data-loose", true);
  }

  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = true;
    ending.removeAttribute("data-loose");
  }
  function tick(now) {
    const dt = Math.max(.3, Math.min((now - last) / 16.67, 1.8));
    last = now;
    const dark = document.body.hasAttribute("data-dark");
    const strength = Math.min(1, Math.max(0, (expiry - now) / 200));
    const keep = Math.pow(.79, dt);
    let moving = false;
    brush.clearRect(-2*size,-2*size,canvas.width,canvas.height);
    for (const g of grains) {
      const x = (g.x - px) / size, y = (g.y - py) / size;
      const influence = Math.max(0, 1 - Math.hypot(x,y) / 1.3) * strength;
      const force = influence * size;
      g.vx = (g.vx + (force * (x * 1.3 + .56 * g.ax) - g.dx) * .115 * dt) * keep;
      const scatter = g.dot ? .7 * g.ay - .22 : .42 * g.ay + .04;
      g.vy = (g.vy + (force * (scatter + y * .38) - g.dy) * .115 * dt) * keep;
      g.dx += g.vx * dt;
      g.dy += g.vy * dt;
      const offset = Math.hypot(g.dx, g.dy);
      if (offset + Math.abs(g.vx) + Math.abs(g.vy) > .12) moving = true;
      brush.fillStyle = dark ? (g.dot ? "#fff8d5" : "#ffb16c") : (g.dot ? "#102c41" : "#b34025");
      const cx = g.x + g.dx, cy = g.y + g.dy;
      const r = g.r * (1 + Math.min(.62, offset / size));
      if (dark && offset > size * .12 && g.ax > .5) {
        brush.fillRect(cx - 2*r, cy - .36*r, 4*r, .72*r);
        brush.fillRect(cx - .36*r, cy - 2*r, .72*r, 4*r);
      } else {
        brush.beginPath();
        brush.arc(cx, cy, r, 0, Math.PI * 2);
        brush.fill();
      }
    }
    if (moving || strength) frame = requestAnimationFrame(tick);
    else settle();
  }
  function disturb(event) {
    if (motion.matches || (event.pointerType === "touch" && event.type === "pointermove")) return;
    const rect = ending.getBoundingClientRect();
    px = event.clientX - rect.left;
    py = Math.max(event.clientY - rect.top, rect.height * .5);
    expiry = performance.now() + (event.type === "pointerdown" ? 420 : 300);
    if (!frame) {
      prepare();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  ending.addEventListener("pointermove", disturb);
  ending.addEventListener("pointerdown", disturb);
  motion.addEventListener("change", settle);
  window.addEventListener("resize", settle);
  document.addEventListener("visibilitychange", settle);
})();
