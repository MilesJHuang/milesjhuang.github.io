(() => {
  const scene = document.querySelector(".seascape");
  const photo = scene.querySelector(".sea-photo");
  const canvas = scene.querySelector("canvas");
  const boat = scene.querySelector(".sailboat");
  const control = document.querySelector(".sea-control");
  const cove = document.querySelector(".bottle-cove");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // Texture coordinates run from the top of the photograph to its bottom.
  const horizon = 0.433;
  let visibleWidth = 1;
  let visibleHeight = 1;
  let boatX = 0;
  let boatY = 0;
  let heave = 0;
  let water = null;
  let elapsed = 0;
  let previousFrame = null;
  let request = 0;
  let paused = false;
  let inView = true;
  let bottleInView = false;

  function createWater() {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl || gl.isContextLost()) return null;

    const program = gl.createProgram();
    const vertex = `
      attribute vec2 corner;
      varying vec2 screen;
      void main() {
        screen = vec2(corner.x, -corner.y) * 0.5 + 0.5;
        gl_Position = vec4(corner, 0.0, 1.0);
      }`;
    const fragment = `
      precision mediump float;
      uniform sampler2D plate;
      uniform vec2 visible;
      uniform vec2 waterline;
      uniform vec2 phase;
      varying vec2 screen;
      void main() {
        vec2 anchor = vec2(0.5, ${horizon});
        vec2 uv = (screen - anchor) * visible + anchor;
        float depth = clamp((uv.y - anchor.y) / (1.0 - anchor.y), 0.0, 1.0);
        vec2 distance = uv - waterline;
        float roll = sin(phase.x + dot(distance, vec2(17.0, 15.0)));
        float crossSea = sin(phase.y + dot(distance, vec2(-10.0, 25.0)));
        float strength = (0.0018 + 0.0082 * depth) * smoothstep(0.0, 0.06, depth);
        uv.y += strength * (roll + 0.4 * crossSea);
        uv.x += strength * (0.85 * crossSea - 0.35 * roll);
        gl_FragColor = texture2D(plate, uv);
      }`;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);
    const visible = gl.getUniformLocation(program, "visible");
    const waterline = gl.getUniformLocation(program, "waterline");
    const phase = gl.getUniformLocation(program, "phase");
    return (first, second) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(visible, visibleWidth, visibleHeight);
      gl.uniform2f(waterline, boatX, boatY);
      gl.uniform2f(phase, first, second);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }

  function draw() {
    const first = (elapsed * 0.85) % (Math.PI * 2);
    const second = (elapsed * 1.42 + 0.6) % (Math.PI * 2);
    const lift = -heave * (Math.sin(first) + 0.4 * Math.sin(second));
    const heel = 2.6 * Math.cos(first) - 0.9 * Math.cos(second);
    const drift = 7 * Math.sin(elapsed * 0.21) + 1.5 * Math.sin(second);
    boat.style.transform = `translate(${drift}px, ${lift}px) rotate(${heel}deg)`;
    if (water) water(first, second);
  }

  function resize() {
    const { width, height } = scene.getBoundingClientRect();
    const cover = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    visibleWidth = width / (photo.naturalWidth * cover);
    visibleHeight = height / (photo.naturalHeight * cover);
    boatX = (boat.offsetLeft / width - 0.5 + boat.offsetWidth / (2 * width)) * visibleWidth + 0.5;
    boatY = ((boat.offsetTop + boat.offsetHeight) / height - horizon) * visibleHeight + horizon;
    const depth = Math.max(0, (boatY - horizon) / (1 - horizon));
    heave = (0.0018 + 0.0082 * depth) * photo.naturalHeight * cover;
    const density = Math.min(devicePixelRatio, 1.5, 1920 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    draw();
  }

  function frame(now) {
    if (previousFrame === null) previousFrame = now;
    const delta = now - previousFrame;
    if (delta >= 1000 / 30 - 1) {
      elapsed += Math.min(delta, 100) / 1000;
      previousFrame = now;
      draw();
    }
    request = requestAnimationFrame(frame);
  }

  function syncPlayback() {
    cancelAnimationFrame(request);
    previousFrame = null;
    control.hidden = reducedMotion.matches || !(inView || bottleInView);
    cove?.toggleAttribute("data-still", paused || document.hidden || !bottleInView);
    if (!paused && !reducedMotion.matches && !document.hidden && inView) {
      request = requestAnimationFrame(frame);
    }
  }

  function prepareWater() {
    if (!reducedMotion.matches && !water) {
      try { water = createWater(); } catch { water = null; }
    }
    canvas.hidden = !water;
    resize();
    syncPlayback();
  }

  function start() {
    if (!photo.naturalWidth) return;
    scene.dataset.driven = "";
    prepareWater();
    new ResizeObserver(resize).observe(scene);
    reducedMotion.addEventListener("change", prepareWater);
    document.addEventListener("visibilitychange", syncPlayback);
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      water = null;
      canvas.hidden = true;
    });
    canvas.addEventListener("webglcontextrestored", prepareWater);
    control.addEventListener("click", () => {
      paused = !paused;
      control.toggleAttribute("data-paused", paused);
      control.title = paused ? "播放海面动画" : "暂停海面动画";
      control.setAttribute("aria-label", control.title);
      syncPlayback();
    });
    const hero = document.querySelector(".notebook");
    if (hero && cove) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === hero) inView = entry.isIntersecting;
          if (entry.target === cove) bottleInView = entry.isIntersecting;
        }
        syncPlayback();
      });
      observer.observe(hero);
      observer.observe(cove);
    }
  }

  if (photo.complete) start();
  else photo.addEventListener("load", start, { once: true });
})();
