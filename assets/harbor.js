(() => {
  const $ = selector => document.querySelector(selector);
  const api = location.origin === "http://127.0.0.1:4173" ? "http://127.0.0.1:8787/" : document.currentScript.dataset.api;
  const scene = $(".seascape"), food = $(".feed-gull"), hint = food.firstElementChild;
  const log = $(".port-log"), tour = $(".port-tour"), note = $(".feed-note");
  const layer = $(".flight"), bird = $(".gulls use:last-child");
  const levels = [0,1,3,5,10,20];
  const names = ["无名海湾","木桩","栈桥","小屋","码头","灯塔"];
  const events = ["","第一根木桩入海","木栈桥铺好啦","海边小屋落成","码头开港","灯塔首次点亮"];
  const stage = total => levels.filter(n => n <= total).length - 1;
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  const day = () => new Date(Date.now()+28800000).toISOString().slice(0,10);
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem("harbor."+key)) ?? fallback; } catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem("harbor."+key, JSON.stringify(value)); } catch {}
  }
  const visitor = read("visitor", crypto.randomUUID());
  save("visitor",visitor);
  const key = api ? "shared."+api : "solo";
  let state = null, preview = null, busy = false, revision = 0, timeout;
  function paint() {
    const index = preview ?? stage(state?.total || 0);
    scene.dataset.port = index;
    document.querySelectorAll(".harbor [data-step]").forEach(g => g.classList.toggle("built", +g.dataset.step <= index));
    $(".keeper").classList.toggle("built", index === 5);
    tour.hidden = preview === null;
    tour.querySelector("span").textContent = index + " / 5　" + names[index];
    hint.hidden = busy || !tour.hidden || !!read(key+".mine",0);
    $(".port-source").textContent = !state ? "计数暂不可用" : !api ? "单机模式 · 仅此浏览器" :
      location.hostname === "127.0.0.1" ? "本地试玩 · 各浏览器共享" : "全站共同建设";
    const stats = [state?.total,state?.today,read(key+".mine",0)];
    log.querySelectorAll("b").forEach((b,i) => b.textContent = stats[i] ?? "—");
    const i = stage(state?.total || 0);
    $(".port-next").textContent = !state ? "等待连接" : i === 5 ? "灯塔已点亮 · 谢谢你来建港" :
      "下一步 · " + names[i+1] + "　还差 " + (levels[i+1]-state.total) + " 次";
    $(".port-log progress").value = i === 5 ? 1 : ((state?.total || 0)-levels[i])/(levels[i+1]-levels[i]);
    const list = log.querySelector("ol");
    list.replaceChildren();
    for (const item of state?.milestones || []) {
      const li = document.createElement("li");
      li.textContent = item.day + "　" + events[levels.indexOf(item.level)];
      list.append(li);
    }
    if (!list.children.length) list.textContent = state ? "等第一位访客撒下面包……" : "暂时无法读取";
  }
  async function count(add) {
    if (api) {
      const response = await fetch(api, {signal:AbortSignal.timeout(5500), ...(add && {
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({visitor,id:crypto.randomUUID()})
      })});
      if (!response.ok) throw Error("harbor unavailable");
      return response.json();
    }
    const data = read("local",state || {total:0,milestones:[]});
    if (data.day !== day()) { data.day = day(); data.today = 0; }
    data.accepted = add && data.today < 10;
    if (data.accepted) {
      data.today++;
      data.total++;
      if (levels.includes(data.total)) data.milestones.unshift({level:data.total, day:data.day});
      save("local",data);
    }
    return data;
  }
  async function refresh() {
    if (busy) return;
    const id = ++revision;
    const data = await count(false).catch(()=>null);
    if (revision === id) { state = data; paint(); }
  }
  function fly(event) {
    const bounds = layer.getBoundingClientRect(), start = bird.getBoundingClientRect();
    const x = event.detail ? event.clientX-bounds.left : bounds.width*.55;
    const y = event.detail ? event.clientY-bounds.top : bounds.height*.78;
    const dx = start.left+start.width/2-bounds.left-x, dy = start.top+start.height/2-bounds.top-y;
    function add(cls, frames, duration, delay=0, html="") {
      const el = document.createElement("div");
      el.className = cls;
      el.style.left = x+"px";
      el.style.top = y+"px";
      el.innerHTML = html;
      layer.append(el);
      el.animate(frames,{duration,delay,easing:"ease-in-out"});
      el.style.opacity = 0;
    }
    for (let i=-2;i<=2;i++) {
      const end = "translate("+i*9+"px,"+i%2*6+"px) rotate("+i*37+"deg)";
      add("crumb",[{opacity:1,transform:"translateY(-64px)"},{opacity:1,transform:end,offset:.3},
        {opacity:1,transform:end,offset:.9},{opacity:0,transform:"scale(.2)"}],1350,i*35+80);
    }
    for (const delay of [320,1250,1440]) add("ring",[{opacity:1,transform:"scale(.1)"},{opacity:0,transform:"scale(1.65)"}],850,delay);
    for (let i=-2;i<=2;i++) add("drop",[{opacity:1},{opacity:.9,transform:"translate("+i*16+"px,-28px)"},{opacity:0,transform:"translate("+i*24+"px,4px)"}],510,1320,"<b style='color:#dffaff'>●</b>");
    add("heart",[{opacity:0},{opacity:1,offset:.3},{opacity:0,transform:"translateY(-85px)"}],1150,1500,"♥");
    const home = "translate("+dx+"px,"+dy+"px) scale("+start.width/80+")";
    const tilt = dx>0 ? -24 : 24;
    bird.style.visibility = "hidden";
    add("diver",[
      {opacity:1,transform:home},
      {opacity:1,transform:"translate("+dx*.54+"px,"+dy*.85+"px) rotate("+tilt+"deg)",offset:.29},
      {opacity:1,transform:"translateY(-11px)",offset:.48},
      {opacity:1,transform:"translate("+dx*.35+"px,"+dy*.65+"px) rotate("+(-tilt)+"deg)",offset:.73},
      {opacity:1,transform:home}
    ],2840,0,'<svg width="80" height="44" viewBox="0 -4 64 35" style="overflow:visible"><path fill="#ffb64b" d="m29 20 3 7 2-7Z"/><path fill="#fff7df" d="M24 13h14l-6 10Z"/><g class="wing"><path fill="#fff6db" d="M0 3Q21 3 31 17Q42 1 64 0L37 20 29 23Z"/><path fill="#567a8e" d="M0 3 29 23 31 17ZM31 17 37 20 64 0Z"/></g></svg>');
  }
  food.onclick = async event => {
    if (busy || preview !== null) return;
    busy = true;
    revision++;
    clearTimeout(timeout);
    note.textContent = "";
    hint.hidden = true;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches || $(".sea-control").hasAttribute("data-paused") || !layer.animate;
    if (!still) fly(event);
    else note.textContent = "海鸥叼走了面包 ♡";
    const request = count(true).catch(()=>null);
    await wait(still ? 500 : 2850);
    layer.replaceChildren();
    bird.style.visibility = "";
    const data = await request;
    if (data?.accepted) save(key+".mine",read(key+".mine",0)+1);
    if (data) state = data;
    const milestone = levels.indexOf(data?.total);
    note.textContent = !data ? "暂时无法确认计数" : !data.accepted ? "海鸥吃饱啦，本次未计入建设" :
      milestone > 0 ? events[milestone]+" · 第 "+data.total+" 次投喂" :
      "第 "+data.total+" 次投喂"+(data.total<20 ? " · 距"+names[stage(data.total)+1]+"还差 "+(levels[stage(data.total)+1]-data.total)+" 次" : "　♡");
    paint();
    timeout = setTimeout(()=>{ note.textContent = ""; hint.hidden = !tour.hidden || !!read(key+".mine",0); },3000);
    await wait(still ? 2500 : 160);
    busy = false;
    $(".tour-start").disabled = false;
  };
  $(".port-open").onclick = () => {
    $(".tour-start").disabled = busy;
    log.showModal();
    refresh();
  };
  function show(index) {
    preview = index;
    note.textContent = "";
    food.disabled = index !== null;
    paint();
  }
  $(".tour-start").onclick = () => { log.close(); show(1); tour.querySelector("button").focus(); };
  const buttons = tour.querySelectorAll("button");
  buttons[0].onclick = () => show(preview === 1 ? 5 : preview-1);
  buttons[1].onclick = () => show(preview%5+1);
  buttons[2].onclick = () => { show(null); $(".port-open").focus(); };
  window.addEventListener("focus",refresh);
  food.hidden = $(".port-open").hidden = false;
  paint();
  refresh();
})();
