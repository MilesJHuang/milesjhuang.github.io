(() => {
  const scene = document.querySelector(".seascape");
  const print = scene.querySelector(".sea-print");
  const boat = scene.querySelector(".sailboat");
  const ship = boat.querySelector("img");
  const canvas = scene.querySelector("canvas");
  const context = canvas.getContext("2d");
  const control = document.querySelector(".sea-control");
  const motionLabel = control.querySelector(".motion-label");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(max-aspect-ratio: 9/10)");
  let width, height, horizon, sunlight, shipSize, shipX, shipY;
  let time = 0;
  let lastFrame = 0;
  let frame;
  let inView = true;
  let paused = false;

  // Project the light path and horizon from the cropped print into the viewport.
  function measure() {
    width = scene.clientWidth;
    height = scene.clientHeight;
    const style = getComputedStyle(scene);
    const anchorX = parseFloat(style.getPropertyValue("--anchor-x")) / 100;
    const anchorY = parseFloat(style.getPropertyValue("--anchor-y")) / 100;
    const scale = Math.max(width / print.naturalWidth, height / print.naturalHeight);
    const printWidth = print.naturalWidth * scale;
    const printHeight = print.naturalHeight * scale;
    const sunX = portrait.matches ? .742 : .775;
    const seaY = portrait.matches ? .688 : .61;
    sunlight = width * anchorX + printWidth * (sunX - anchorX);
    horizon = height * anchorY + printHeight * (seaY - anchorY);
    shipSize = boat.offsetWidth;
    shipX = boat.offsetLeft + shipSize / 2;
    shipY = boat.offsetTop + shipSize * .95;
    if (context) {
      const density = Math.min(devicePixelRatio, 1.75, 2600 / width);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round((height - horizon) * density);
      canvas.style.top = horizon + "px";
      canvas.style.height = height - horizon + "px";
      context.setTransform(density, 0, 0, density, 0, -horizon * density);
    }
    draw();
  }

  // Two swells cross at different angles. The bow and stern sample the same surface.
  function swell(x, y) {
    const near = Math.max(0, (y - horizon) / (height - horizon));
    const along = x / shipSize;
    return Math.sqrt(near) * shipSize * (
      .045 * Math.sin(along * 1.63 - near * 13 + time * 1.18) +
      .019 * Math.sin(along * 2.54 + near * 18 - time * 1.82)
    );
  }

  // Short broken highlights follow the ridges, with closer marks spaced further apart.
  const flecks = Array.from({ length: 270 }, (_, index) => {
    const depth = Math.random() ** 1.7;
    const lit = index % 3 === 0;
    return {
      depth,
      lit,
      offset: lit ? (Math.random() + Math.random() - 1) * (.065 + depth * .13) : Math.random(),
      phase: Math.random() * Math.PI * 2,
      length: .025 + Math.random() * .095
    };
  });

  function drawGlints() {
    for (const fleck of flecks) {
      const y = horizon + (height - horizon) * fleck.depth;
      const x = (fleck.lit ? sunlight : 0) + width * fleck.offset;
      const rise = swell(x, y);
      const gleam = Math.cos(fleck.phase + time * 1.9 + rise * .26);
      if (gleam < .15) continue;
      const length = shipSize * fleck.length * (.38 + fleck.depth) * gleam;
      const drift = Math.sin(fleck.phase + time * .84) * shipSize * .045;
      const left = x + drift - length / 2;
      context.globalAlpha = (gleam - .15) * (fleck.lit ? .69 : .4);
      context.fillStyle = fleck.lit ? "#ffdda5" : "#fff5d7";
      const right = left + length;
      const tip = y + swell(right, y) + Math.sin(fleck.phase) * .85;
      context.beginPath();
      context.moveTo(left, y + rise);
      context.lineTo(left + length * .48, (y + rise + tip) * .5 - .55 - fleck.depth);
      context.lineTo(right, tip);
      context.lineTo(left + length * .31, (y + rise + tip) * .5 + .46);
      context.fill();
    }
  }

  function drawReflection(x, y, angle) {
    if (!ship.naturalWidth) return;
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(shipSize, shipSize);
    // A broken reflection gets shorter and dimmer as the water gets rougher.
    for (let row = 0; row < 32; row++) {
      const depth = row / 32;
      const ripple = Math.sin(row * 2.4 + time * 2.1) * (.025 + .06 * depth);
      const sourceY = ship.naturalHeight * (.96 - depth * .9);
      context.globalAlpha = .36 * (1 - depth);
      context.drawImage(ship, 0, sourceY, ship.naturalWidth, ship.naturalHeight * .026,
        -.5 + ripple, row * .011, 1, .007);
    }
    context.fillStyle = "#0d3554";
    context.globalAlpha = .65;
    context.beginPath();
    context.ellipse(0, .012, .395, .019, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff1ce";
    for (let i = 0; i < 34; i++) {
      const phase = time * 2.5 + i * 1.7;
      const length = .016 + .021 * (1 + Math.sin(phase));
      const left = -.43 + i * .028 + .03 * Math.cos(phase * .5);
      context.globalAlpha = .45 + .35 * Math.sin(phase);
      context.fillRect(left, .014 * Math.sin(i * .45 + time * 2) + .016, length, .006);
    }
    context.restore();
  }

  function draw() {
    const drift = shipSize * (.063 * Math.sin(time * .23) + .017 * Math.sin(time * 1.18));
    const x = shipX + drift;
    const halfHull = shipSize * .36;
    const bow = swell(x - halfHull, shipY);
    const stern = swell(x + halfHull, shipY);
    const lift = (bow + stern) / 2;
    const angle = Math.atan2(stern - bow, halfHull * 2);
    boat.style.transform = `translate(${drift}px, ${lift}px) rotate(${angle}rad)`;
    if (!context) return;
    context.clearRect(0, horizon, width, height - horizon);
    context.save();
    drawGlints();
    drawReflection(x, shipY + lift, angle);
    context.restore();
  }

  function animate(now) {
    if (now - lastFrame >= 32) {
      if (lastFrame) time += Math.min(now - lastFrame, 90) / 1000;
      lastFrame = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function playback() {
    cancelAnimationFrame(frame);
    lastFrame = 0;
    control.hidden = reduceMotion.matches;
    if (!paused && !document.hidden && inView && !reduceMotion.matches) {
      frame = requestAnimationFrame(animate);
    }
  }

  control.addEventListener("click", () => {
    paused = !paused;
    control.toggleAttribute("data-paused", paused);
    motionLabel.textContent = paused ? "恢复海浪" : "暂停海浪";
    playback();
  });

  function start() {
    measure();
    playback();
    new ResizeObserver(measure).observe(scene);
    print.addEventListener("load", measure);
    ship.addEventListener("load", draw);
    reduceMotion.addEventListener("change", playback);
    document.addEventListener("visibilitychange", playback);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      playback();
    }).observe(scene);
  }

  if (print.complete && print.naturalWidth) start();
  else print.addEventListener("load", start, { once: true });
})();
