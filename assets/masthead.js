(() => {
  const header = document.querySelector(".masthead");
  const menu = header.querySelector(".contents-menu");
  const links = [...menu.querySelectorAll("nav a")];
  const bottle = document.querySelector(".bottle-notes");
  const music = header.querySelector(".mini-player");
  const audio = music.querySelector("audio");
  const play = music.querySelector(".play-track");
  const seek = music.querySelector(".track-seek");
  const error = music.querySelector(".music-error");

  function raiseHeader() {
    header.toggleAttribute("data-raised", scrollY > 16);
  }
  function closeOutside(target) {
    if (menu.open && !menu.contains(target)) menu.open = false;
    if (music.open && !music.contains(target)) music.open = false;
  }
  function openDestination(hash) {
    if (bottle && (hash === "#work" || hash === "#articles")) bottle.open = true;
  }
  function markLocation() {
    for (const link of links) {
      const current = link.origin === location.origin && link.pathname === location.pathname && link.hash === location.hash;
      if (current) link.setAttribute("aria-current", link.hash ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
  }
  raiseHeader();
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
    const panel = music.open ? music : menu;
    if (event.key === "Escape" && panel.open) {
      panel.open = false;
      panel.querySelector("summary").focus();
    }
  });
  menu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    menu.open = false;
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
    play.title = playing ? "暂停音乐" : "播放音乐";
    play.setAttribute("aria-label", play.title);
  }
  const pauseKey = "journal.music.paused";
  function rememberPause(paused) {
    try {
      if (paused) sessionStorage.setItem(pauseKey, "1");
      else sessionStorage.removeItem(pauseKey);
    } catch { /* Playback also works without session storage. */ }
  }
  async function startMusic() {
    error.hidden = true;
    if (audio.error) audio.load();
    try { await audio.play(); }
    catch (reason) {
      if (reason.name !== "AbortError" && reason.name !== "NotAllowedError") error.hidden = false;
    }
  }
  play.addEventListener("click", () => {
    const wasPlaying = !audio.paused && !audio.ended;
    rememberPause(wasPlaying);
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
  let manuallyPaused = false;
  try { manuallyPaused = sessionStorage.getItem(pauseKey) === "1"; } catch {}
  if (!manuallyPaused) startMusic();
})();
