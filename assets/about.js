(() => {
  const api = location.origin === "http://127.0.0.1:4173" ? "http://127.0.0.1:8787/" : document.currentScript.dataset.api;
  const note = document.querySelector(".shore-count");
  if (!note) return;
  async function refresh() {
    try {
      let total = 0;
      if (api) {
        const response = await fetch(api, {signal: AbortSignal.timeout(5000)});
        if (!response.ok) return;
        total = (await response.json()).total;
      } else {
        total = JSON.parse(localStorage.getItem("harbor.local"))?.total ?? 0;
      }
      if (!Number.isSafeInteger(total) || total < 0) return;
      note.querySelector("strong").textContent = total.toLocaleString(document.documentElement.lang);
      const unit = note.querySelector("span");
      if (unit) unit.textContent = total === 1 ? "time" : "times";
      note.hidden = false;
    } catch { /* The letter can be read without a network connection. */ }
  }
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
})();
