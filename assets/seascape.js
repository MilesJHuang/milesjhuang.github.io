(() => {
  const en = document.documentElement.lang === "en";
  const scene = document.querySelector(".seascape");
  const grip = scene.querySelector(".sun-grip");
  const rail = scene.querySelector(".sun-slot");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const control = document.querySelector(".sea-control");
  const label = control.querySelector(".motion-label");
  const page = document.body;
  const sky = scene.querySelector(".constellation");
  const key = "journal.daylight";
  let value, drag = null, override = false, transition = 0, meteor;
  let paused = false, visible = true;
  const limit = n => Math.max(0, Math.min(n, 1));

  // A clock-based illustration. It never asks for a location.
  function localLight() {
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60;
    const stops = [[0,0],[5,0],[6,24],[7,40],[9,68],[12,94],[15,78],[17,55],[18,30],[19,0],[24,0]];
    const i = stops.findIndex(([h]) => h > hour);
    const [start, low] = stops[i-1], [end, high] = stops[i];
    scene.style.setProperty("--mist", limit(1 - Math.abs(hour - 6.75) / 2.25) * (override ? 0 : 1));
    return low + (high-low) * (hour-start)/(end-start);
  }
  // Fixed holes in the cardstock. Keep the lettering quiet.
  for (let i = 1; i <= 102; i++) {
    const star = document.createElement("i");
    const x = (i * 61.803) % 100, y = (i * i * 14.1421) % 100;
    star.style.left = x + "%";
    star.style.top = y + "%";
    star.style.opacity = (y < 19 || (x < 47 && y < 78)) ? .17 : .4 + (i % 7) / 11;
    star.style.setProperty("--star", (1 + i % 4 * .54) + "px");
    sky.append(star);
  }

  function placeSun(next) {
    value = Math.max(0, Math.min(next, 100));
    const lift = value / 100;
    const night = limit((.22 - lift) / .185);
    const twilight = limit((.70 - lift) / .47);
    const moon = value <= 12 && !drag;
    const state = en ? (moon ? "Night" : value < 35 ? "Twilight" : "Day") : moon ? "夜晚" : value < 35 ? "晨昏" : "白天";
    scene.style.setProperty("--sun-y", "calc(var(--sun-bottom) - (var(--sun-bottom) - var(--sun-top)) * " + lift + ")");
    scene.style.setProperty("--dusk", twilight);
    scene.style.setProperty("--light", limit((lift - .7) / .3));
    scene.style.setProperty("--night", night);
    scene.style.setProperty("--shadow", (5 + 8 * lift) + "px");
    if (night > .57 && !page.hasAttribute("data-dark") && meteor) meteor.currentTime = 0;
    page.toggleAttribute("data-dark", night > .57);
    grip.toggleAttribute("data-moon", moon);
    const hint = grip.querySelector("span");
    const note = en ? (moon ? "Tap the moon" : "Drag up or down") : moon ? "轻点月亮" : "上下拖动";
    if (hint.textContent !== note) hint.textContent = note;
    grip.setAttribute("aria-valuenow", Math.round(value));
    grip.setAttribute("aria-valuetext", state + (en ? ", sun height " : "，太阳高度 ") + Math.round(value) + "%");
  }
  function saveSun() {
    override = true;
    try { sessionStorage.setItem(key, String(value)); } catch { /* storage is optional */ }
  }
  function synchronize() {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved !== null && Number.isFinite(Number(saved))) {
        override = true;
        placeSun(Number(saved));
      }
    } catch { /* private browsing */ }
    if (!override) placeSun(localLight());
  }
  synchronize();
  window.addEventListener("pageshow", synchronize);
  setInterval(() => {
    if (!override && !drag && !document.hidden) placeSun(localLight());
  }, 60000);
  grip.hidden = false;

  function takeControl() {
    cancelAnimationFrame(transition);
    override = true;
    scene.style.setProperty("--mist", 0);
  }
  function moveTo(target) {
    takeControl();
    const start = performance.now(), initial = value;
    function slide(now) {
      const t = motion.matches ? 1 : limit((now-start) / 930);
      placeSun(initial + (target-initial) * t*t*(3-2*t));
      if (t < 1) transition = requestAnimationFrame(slide);
      else saveSun();
    }
    slide(start);
  }
  function pickUp(event) {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    takeControl();
    const track = rail.getBoundingClientRect();
    const atMoon = event.currentTarget === grip && grip.hasAttribute("data-moon");
    const atTrack = event.currentTarget === rail;
    const atCursor = (track.bottom - event.clientY) * 100 / track.height;
    grip.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, y: event.clientY, start: (atTrack || atMoon) ? atCursor : value,
             height: track.height, moved: atTrack, atMoon };
    if (atTrack) placeSun(atCursor);
  }
  grip.addEventListener("pointerdown", pickUp);
  rail.addEventListener("pointerdown", pickUp);
  grip.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const distance = drag.y - event.clientY;
    if (!drag.moved && Math.abs(distance) < 4) return;
    drag.moved = true;
    placeSun(drag.start + 100 * distance / drag.height);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const tap = event.type === "pointerup" && !drag.moved;
    const target = drag.atMoon ? 70 : 0;
    drag = null;
    if (tap) moveTo(target);
    else { placeSun(value); saveSun(); }
  }
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) grip.addEventListener(type, release);
  grip.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) moveTo(value <= 12 ? 70 : 0);
      return;
    }
    const values = { ArrowUp: value + 5, ArrowDown: value - 5, ArrowRight: value + 5, ArrowLeft: value - 5,
      Home: 0, End: 100, PageUp: value + 20, PageDown: value - 20 };
    if (!Object.hasOwn(values, event.key)) return;
    event.preventDefault();
    takeControl();
    placeSun(values[event.key]);
    saveSun();
  });
  function roll(event) {
    if (event.ctrlKey || !event.deltaY) return;
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
    const next = value - Math.sign(pixels) * Math.min(12, Math.abs(pixels) * .23);
    if ((value === 0 && next < 0) || (value === 100 && next > 100)) return;
    event.preventDefault();
    takeControl();
    placeSun(next);
    saveSun();
  }
  grip.addEventListener("wheel", roll, { passive: false });
  rail.addEventListener("wheel", roll, { passive: false });

  // Borrow the archive while the letter is open, so links and case descriptions
  // are identical to the ones below the cover, even with scripts disabled.
  const bottle = scene.querySelector(".sea-bottle");
  const desk = document.querySelector(".letter-desk");
  const paper = desk.querySelector(".writing-paper");
  const letter = document.querySelector(".bottle-letter");
  const home = letter.parentElement;
  const films = letter.querySelectorAll(".case video");
  const soundtrack = document.querySelector(".mini-player audio");
  function pauseFilms(except) {
    for (const film of films) if (film !== except) film.pause();
  }
  for (const film of films) {
    film.addEventListener("play", () => {
      soundtrack?.pause();
      pauseFilms(film);
    });
    const project = film.closest("details");
    const chapters = project.querySelector(".film-chapters");
    if (chapters) {
      const buttons = [...chapters.querySelectorAll("button[data-start]")];
      for (const button of buttons) {
        button.addEventListener("click", () => {
          film.currentTime = Number(button.dataset.start);
          film.scrollIntoView({ block: "nearest" });
          film.play().catch(() => film.focus());
        });
      }
      film.addEventListener("timeupdate", () => {
        const current = buttons.filter(button => Number(button.dataset.start) <= film.currentTime).pop();
        for (const button of buttons) {
          if (button === current && !film.ended) button.setAttribute("aria-current", "true");
          else button.removeAttribute("aria-current");
        }
      });
      chapters.hidden = false;
    }
    project.addEventListener("toggle", () => {
      if (!project.open) film.pause();
    });
  }
  soundtrack?.addEventListener("play", () => pauseFilms());
  home.addEventListener("toggle", () => {
    if (!home.open && home.contains(letter)) pauseFilms();
  });
  if (desk.showModal) {
    function openLetter(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      bottle.classList.add("uncork");
      paper.append(letter);
      desk.showModal();
      desk.scrollTop = 0;
    }
    for (const entry of [bottle, document.querySelector(".read-down")]) entry.addEventListener("click", openLetter);
    desk.addEventListener("click", event => {
      if (event.target === desk) desk.close();
    });
    desk.addEventListener("close", () => {
      pauseFilms();
      home.append(letter);
      bottle.classList.remove("uncork");
    });
    window.addEventListener("pagehide", () => {
      if (desk.open) desk.close();
    });
  }

  const vessel = scene.querySelector(".paper-boat");
  let pull = null, drift;
  vessel.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || motion.matches) return;
    vessel.setPointerCapture(event.pointerId);
    drift?.cancel();
    pull = { x: event.clientX, dx: 0, id: event.pointerId };
  });
  vessel.addEventListener("pointermove", event => {
    if (pull?.id !== event.pointerId) return;
    pull.dx = Math.tanh((event.clientX - pull.x) / vessel.offsetWidth) * vessel.offsetWidth * .54;
    vessel.style.translate = pull.dx + "px 0";
  });
  function nudge(offset) {
    if (motion.matches || !vessel.animate) return;
    drift?.cancel();
    const impulse = Math.abs(offset) > 4 ? offset : -vessel.offsetWidth * .15;
    drift = vessel.animate([
      { translate: offset + "px 0", rotate: "0deg" },
      { translate: impulse * 1.24 + "px 0", rotate: Math.sign(impulse) * 4 + "deg", offset: .2 },
      { translate: -impulse * .18 + "px 0", rotate: -Math.sign(impulse) * 1.5 + "deg", offset: .68 },
      { translate: "0px 0", rotate: "0deg" }
    ], { duration: 1800, easing: "ease-out" });
  }
  vessel.addEventListener("lostpointercapture", event => {
    if (pull?.id !== event.pointerId) return;
    vessel.style.removeProperty("translate");
    nudge(pull.dx);
    pull = null;
  });
  vessel.addEventListener("click", event => { if (event.detail === 0) nudge(0); });

  // Each wave moves as a single sheet. The hull is tucked behind the fourth sheet.
  const movements = [];
  function rock(layer, dx, dy, angle, duration) {
    const pose = t => "translate(" + dx * t + "%," + dy * t + "%) rotate(" + angle * t + "deg)";
    const movement = layer.animate([{ transform: pose(-1) }, { transform: pose(1) }],
      { duration: duration * 1000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    movements.push(movement);
  }
  if (scene.animate) {
    scene.querySelectorAll(".slice").forEach((sheet, i) => {
      const sign = i % 2 ? 1 : -1;
      rock(sheet, sign * (1.1 + i * .18), sign * (i === 3 ? 1.3 : .8), 0, 3.4 + (i * 1.3) % 3);
    });
    rock(vessel, 4.5, 2.6, -2.8, 4.3);
    rock(scene.querySelector(".clouds"), 1.2, 0, 0, 15);
    rock(scene.querySelector(".gulls"), -5, 3.2, 2, 7.8);
    rock(scene.querySelector(".sun-path"), 2.5, 0, 0, 3.3);
    rock(bottle.querySelector("svg"), 5, -4, 4, 3.7);
    rock(scene.querySelector(".lantern-beam"), 0, 0, 6, 5.4);
    meteor = scene.querySelector(".meteor").animate([
      { opacity: 0, translate: "0 0" },
      { opacity: .9, translate: "-4vw 2vw", offset: .013 },
      { opacity: 0, translate: "-21vw 11vw", offset: .065 },
      { opacity: 0, translate: "-21vw 11vw" }
    ], { duration: 19200, delay: 2200, iterations: Infinity });
    movements.push(meteor);
  }
  function playback() {
    control.hidden = motion.matches || !movements.length;
    for (const animation of movements) {
      if (paused || motion.matches || !visible || document.hidden) animation.pause();
      else animation.play();
    }
  }
  control.addEventListener("click", () => {
    paused = !paused;
    control.toggleAttribute("data-paused", paused);
    label.textContent = en ? (paused ? "Resume waves" : "Pause waves") : paused ? "恢复海浪" : "暂停海浪";
    playback();
  });
  document.addEventListener("visibilitychange", playback);
  motion.addEventListener("change", playback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playback();
    }).observe(scene);
  }
  playback();
})();
