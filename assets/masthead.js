(() => {
  const header = document.querySelector(".masthead");
  const menu = header.querySelector(".menu-links");
  const toggle = header.querySelector(".menu-toggle");
  const links = [...menu.querySelectorAll("a")];
  const bottle = document.querySelector(".bottle-notes");
  const music = header.querySelector(".mini-player");
  const audio = music.querySelector("audio");
  const play = music.querySelector(".play-track");
  const seek = music.querySelector(".track-seek");
  const error = music.querySelector(".music-error");

  function raiseHeader() {
    header.toggleAttribute("data-raised", scrollY > 16);
  }
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    if (open) music.open = false;
  }
  function closeOutside(target) {
    if (!menu.contains(target) && !toggle.contains(target)) setMenu(false);
    if (music.open && !music.contains(target)) music.open = false;
  }
  function openDestination(hash) {
    if (bottle && ["#bottle", "#work", "#articles"].includes(hash)) bottle.open = true;
  }
  function markLocation() {
    for (const link of links) {
      const current = link.origin === location.origin && link.pathname === location.pathname && link.hash === location.hash;
      if (current) link.setAttribute("aria-current", link.hash ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
  }
  const language = header.querySelector(".switch-lang");
  function keepSection() {
    if (language && (language.hash || location.hash)) language.hash = ["#work", "#articles", "#bottle"].includes(location.hash) ? location.hash : "";
  }
  keepSection();
  addEventListener("hashchange", keepSection);
  raiseHeader();
  toggle.hidden = false;
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  matchMedia("(max-width: 760px)").addEventListener("change", () => setMenu(false));
  document.querySelector(".read-down")?.addEventListener("click", () => {
    if (!document.querySelector(".letter-desk")?.showModal) openDestination("#bottle");
  });
  openDestination(location.hash);
  markLocation();
  addEventListener("scroll", raiseHeader, { passive: true });
  addEventListener("hashchange", () => {
    openDestination(location.hash);
    markLocation();
  });
  document.addEventListener("pointerdown", event => closeOutside(event.target));
  document.addEventListener("focusin", event => closeOutside(event.target));
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (music.open) {
      music.open = false;
      play.focus();
    } else if (toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  menu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setMenu(false);
    if (link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
    openDestination(link.hash);
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });

  const clock = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  function updateProgress() {
    if (!Number.isFinite(audio.duration)) return;
    seek.disabled = false;
    seek.max = audio.duration;
    seek.value = audio.currentTime;
    seek.style.setProperty("--progress", (audio.currentTime / audio.duration * 100) + "%");
    const time = clock(audio.currentTime) + " / " + clock(audio.duration);
    seek.setAttribute("aria-valuetext", time);
    seek.title = time;
  }
  function updatePlayButton() {
    const playing = !audio.paused && !audio.ended;
    music.toggleAttribute("data-playing", playing);
    play.title = document.documentElement.lang === "en" ? (playing ? "Pause music" : "Play music") : playing ? "暂停音乐" : "播放音乐";
    play.setAttribute("aria-label", play.title);
  }
  const pauseKey = "journal.music.paused";
  const positionKey = "journal.music.position";
  function readSetting(key) {
    try { return sessionStorage.getItem(key); }
    catch { return null; }
  }
  function saveSetting(key, value) {
    try { sessionStorage.setItem(key, value); }
    catch { /* Browsing and playback work with storage disabled. */ }
  }
  async function startMusic() {
    error.hidden = true;
    if (audio.error) audio.load();
    try { await audio.play(); }
    catch (reason) {
      if (reason.name !== "AbortError" && reason.name !== "NotAllowedError") error.hidden = false;
    }
  }
  play.addEventListener("click", event => {
    event.preventDefault();
    music.open = true;
    const wasPlaying = !audio.paused && !audio.ended;
    saveSetting(pauseKey, wasPlaying ? "1" : "0");
    if (wasPlaying) audio.pause();
    else startMusic();
  });
  seek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
    updateProgress();
  });
  for (const name of ["loadedmetadata", "durationchange", "timeupdate"]) audio.addEventListener(name, updateProgress);
  for (const name of ["play", "pause", "ended"]) audio.addEventListener(name, updatePlayButton);
  audio.addEventListener("error", () => { error.hidden = false; });
  audio.controls = false;
  audio.hidden = true;
  seek.hidden = false;
  updatePlayButton();
  updateProgress();
  function restorePosition() {
    const seconds = Number(readSetting(positionKey));
    if (seconds > 0 && seconds < audio.duration - 1) audio.currentTime = seconds;
  }
  if (audio.readyState >= 1) restorePosition();
  else audio.addEventListener("loadedmetadata", restorePosition, { once: true });
  window.addEventListener("pagehide", () => {
    if (audio.readyState) saveSetting(positionKey, audio.ended ? 0 : audio.currentTime);
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    restorePosition();
    if (readSetting(pauseKey) === "1") audio.pause();
    else startMusic();
  });
  if (readSetting(pauseKey) !== "1") startMusic();
})();
