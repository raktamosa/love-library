const $ = s => document.querySelector(s);
const ring = (n, rx, ry, d, c) => Array.from({length:n}, (_, i) => `<ellipse cy="${-d}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${i*360/n})"/>`).join("");
const dot = (r, c, x=0, y=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const heads = {
  "mawar": () => dot(25,"#b92d45") + ring(5,13,10,13,"#d3435a") + dot(13,"#a8243c") + '<path d="M-7 1q4-12 13-3t-8 8q-6-5 3-8" fill="none" stroke="#f08a98" stroke-width="2.5"/>',
  "tulip": () => '<path d="M-22-20L-10-8 0-27 10-8 22-20Q28 24 0 24T-22-20Z" fill="#f0784f"/><path d="M0-27Q18 0 0 24-18 0 0-27Z" fill="#f89a6c"/>',
  "matahari": () => ring(14,6,15,20,"#f6bd2b") + dot(15,"#6b3f1d") + dot(8,"#4d2b12"),
  "daisy": () => ring(12,5,14,17,"#fff") + dot(10,"#f5c33b"),
  "lily": () => ring(6,8,23,18,"#f6a8c0") + ring(6,2,12,10,"#d85c86") + dot(4,"#f6d365"),
  "peony": () => ring(8,13,13,17,"#f4a1bd") + ring(6,11,11,9,"#ee86a8") + dot(10,"#f9c2d3"),
  "lavender": () => Array.from({length:11}, (_, i) => dot(7, i%2?"#a98ad8":"#8b6cc4", i===10?0:(i%2?6:-6), 24-i*5)).join(""),
  "sakura": () => ring(5,12,17,15,"#ffd1dc") + dot(7,"#e8718d"),
  "kembang-sepatu": () => ring(5,17,19,14,"#e23b4e") + dot(8,"#8d1427") + '<path d="M0 0L16-24" stroke="#f6c453" stroke-width="4" stroke-linecap="round"/>',
  "forget-me-not": () => [[-13,6],[13,4],[0,-14]].map(([x,y]) => `<g transform="translate(${x} ${y}) scale(.6)">${ring(5,10,11,11,"#7fb2f0")}${dot(6,"#ffd95a")}</g>`).join("")
};
const head = k => (heads[k] || heads.daisy)();
const bloom = k => `<svg class="bloom" viewBox="-50 -45 100 140"><path d="M0 10Q6 50 0 92" stroke="#4f7d45" stroke-width="4" fill="none"/><path d="M2 62Q34 56 34 34 6 36 2 62M1 74Q-30 70-32 48-6 50 1 74" fill="#6b9b57"/>${head(k)}</svg>`;

const photos = [...document.querySelectorAll(".polaroid")];
const picked = new Set();
const code = "19";
const left = () => {
  const n = photos.length - picked.size;
  return n ? `${n} bunga lagi` : "semua bunga sudah terpetik";
};
const spots = [[130,55],[88,70],[172,70],[55,108],[110,105],[158,108],[204,108],[80,142],[133,148],[182,143]];
const bouquet = () => {
  const stalks = [...picked].map((p, i) => {
    const [x,y] = spots[i % spots.length];
    return `<g class="stalk" style="animation-delay:${.08+i*.03}s"><path d="M130 230L${x} ${y}" stroke="#4f7d45" stroke-width="4"/><g transform="translate(${x} ${y})">${head(p.dataset.flower)}</g></g>`;
  }).join("");
  return `<svg viewBox="0 0 260 300"><path d="M35 120L130 90 225 120 140 285H120Z" fill="#b98d63"/>${stalks}<path d="M35 120L130 185 225 120 150 290H110Z" fill="#dcb68a"/><path d="M130 232L95 215V250ZM130 232L165 215V250Z" fill="#c63f5c"/>${dot(9,"#e8899a",130,232)}</svg>`;
};
const refresh = () => {
  $("#count").textContent = `${picked.size}/${photos.length}`;
  $(".mini").innerHTML = bouquet();
};

const overlay = $("#overlay"), card = $("#card"), content = $("#content");
let source = null, closing = false, shown = false, turn = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clear = {backgroundColor:"rgba(5,4,15,0)", backdropFilter:"blur(0px)"};
const dim = {backgroundColor:"rgba(5,4,15,.6)", backdropFilter:"blur(6px)"};
const from = el => {
  const a = (el.querySelector(".sheet") || el).getBoundingClientRect(), b = card.getBoundingClientRect();
  return `translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width},${a.height/b.height})`;
};
const motion = (frames, el = card, ms = 480) => el.animate(frames, {duration: calm?1:ms, easing:"cubic-bezier(.22,.9,.3,1)", fill:"both"});

function done() {
  [card, overlay].forEach(n => n.getAnimations().forEach(a => a.cancel()));
  overlay.hidden = true;
  overlay.style.pointerEvents = "";
  source.classList.remove("open","out");
  source = null;
  closing = false;
}

async function open(el, html) {
  if (closing) done();
  if (source) return;
  source = el;
  const id = ++turn;
  if (el.classList.contains("envelope")) {
    el.classList.add("open");
    await wait(calm?0:500);
    if (id !== turn) return;
  }
  content.innerHTML = html;
  overlay.hidden = false;
  content.scrollTop = 0;
  const start = from(el);
  const letter = el.classList.contains("envelope");
  el.classList.toggle("out", letter);
  motion([clear, dim], overlay);
  motion([{transform:start, opacity:letter?1:0},{opacity:1, offset:.35},{transform:"none", opacity:1}]);
  ($("#pass") || $("#close")).focus({preventScroll:true});
}

async function close() {
  if (!source || closing || overlay.hidden) return;
  closing = true;
  const el = source, id = ++turn;
  const {transform, opacity} = getComputedStyle(card);
  const now = {transform, opacity};
  card.getAnimations().forEach(a => a.cancel());
  const end = from(el);
  overlay.style.pointerEvents = "none";
  motion([dim, clear], overlay, 380);
  const flight = motion([now, {opacity:1, offset:.4},{transform:end, opacity:el.classList.contains("envelope")?1:0}], card, 380);
  try { await flight.finished; } catch { return; }
  if (id !== turn) return;
  done();
  el.focus({preventScroll:true, focusVisible:false});
  if (!shown && picked.size === photos.length) {
    showBouquet();
  }
}

const showBouquet = () => {
  if (source && !closing) return;
  if (picked.size === photos.length) shown = true;
  open($("#basket"), $("#bouquet-text").innerHTML);
  content.querySelector(".bouquet").innerHTML = bouquet();
};

photos.forEach(p => {
  const img = p.querySelector("img");
  const fail = () => img.style.visibility = "hidden";
  img.onerror = fail;
  if (img.complete && !img.naturalWidth) fail();
  p.onclick = () => {
    if (source && !closing) return;
    picked.add(p);
    p.classList.add("picked");
    refresh();
    open(p, `<span class="remain">${left()}</span>${bloom(p.dataset.flower)}<h3>${p.dataset.title}</h3><p class="note">${p.querySelector("template").innerHTML}</p>`);
  };
});
const letterHtml = e => `<div class="letter"><small class="tag">what's in my heart, for you</small><h3>${e.dataset.title}</h3>${e.querySelector("template").innerHTML}</div>`;
const lockHtml = `<div class="lock"><h3>tanggal pertama kali kita chattan</h3><p>input password</p><input id="pass" type="password" autocomplete="off"><small id="wrong"></small><button id="enter">buka</button></div>`;
const tryCode = () => {
  const input = $("#pass");
  if (!input || !source) return;
  if (input.value.trim().toLowerCase() === code) {
    source.classList.remove("locked");
    source.querySelector(".seal").innerHTML = marks.heart;
    content.innerHTML = letterHtml(source);
    content.scrollTop = 0;
    return;
  }
  $("#wrong").textContent = "belum tepat, coba lagi";
  input.classList.remove("shake");
  void input.offsetWidth;
  input.classList.add("shake");
  input.value = "";
  input.focus();
};
content.addEventListener("click", e => e.target.id === "enter" && tryCode());
content.addEventListener("keydown", e => e.key === "Enter" && e.target.id === "pass" && tryCode());
const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">${d}</svg>`;
const petals = Array.from({length:5}, (_, i) => `<ellipse cx="12" cy="6.8" rx="3.1" ry="4.6" transform="rotate(${i*72} 12 12)"/>`).join("");
const marks = {
  sparkle: svg('<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>'),
  heart: svg('<path d="M12 21s-7.500-4.600-9.500-9.200C1.300 8.600 3 5.500 6.200 5.500c2 0 3.400 1.100 5.800 3.400 2.400-2.300 3.800-3.400 5.800-3.400 3.200 0 4.900 3.100 3.700 6.300C19.500 16.400 12 21 12 21z"/>'),
  moon: svg('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'),
  flower: svg(`${petals}<circle cx="12" cy="12" r="2.600" fill="#8e2f45"/>`),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.200"/>')
};
const cycle = [marks.sparkle, marks.heart, marks.moon, marks.flower];
document.querySelectorAll(".envelope").forEach((e, n) => {
  const title = e.querySelector(".title");
  const secret = e.classList.contains("secret");
  e.dataset.title = title.textContent;
  title.innerHTML = `<small>${secret ? "rahasia" : "letter " + String(n + 1).padStart(2, "0")}</small>${title.textContent}`;
  e.querySelector(".seal").innerHTML = secret ? marks.lock : cycle[n % cycle.length];
  const text = e.querySelector("template").content.textContent.trim().replace(/\s+/g, " ").replace(/^hai,?\s*/i, "");
  const head = document.createElement("b"), body = document.createElement("i");
  head.textContent = `hi, ${$("h2 .who").textContent.split(" ")[0]}.`;
  body.textContent = text;
  e.querySelector(".sheet").append(head, body);
  e.onclick = () => open(e, e.classList.contains("locked") ? lockHtml : letterHtml(e));
});
$("#basket").onclick = showBouquet;
$("#close").onclick = close;
overlay.onclick = e => e.target === overlay && close();
addEventListener("keydown", e => e.key === "Escape" && close());
refresh();

const player = $("#player"), disc = $("#disc"), panel = $("#panel"), song = $("#song"), volume = $("#volume");
let x = 12, y = innerHeight * .6, drag = null, moved = false;
const place = () => {
  player.style.transform = `translate(${x}px,${y}px)`;
  const right = x + 30 > innerWidth / 2;
  player.classList.toggle("right", right);
  panel.style.top = y > innerHeight - 190 ? "-80px" : "0";
};
const snap = () => {
  const w = document.documentElement.clientWidth;
  x = x + 30 > w/2 ? w - 72 : 12;
  y = Math.max(12, Math.min(y, innerHeight - 180));
  player.classList.add("snap");
  place();
};
disc.onpointerdown = e => {
  disc.setPointerCapture(e.pointerId);
  player.classList.remove("snap");
  drag = {x:e.clientX - x, y:e.clientY - y, sx:e.clientX, sy:e.clientY};
  moved = false;
};
disc.onpointermove = e => {
  if (!drag) return;
  if (Math.hypot(e.clientX-drag.sx, e.clientY-drag.sy) > 7) moved = true;
  if (!moved) return;
  panel.hidden = true;
  x = e.clientX - drag.x;
  y = e.clientY - drag.y;
  place();
};
disc.onpointerup = disc.onpointercancel = () => { drag = null; snap(); };
const stopWaiting = () => unlock.forEach(t => removeEventListener(t, startSong, true));
const sync = () => {
  const on = !song.paused && !song.muted;
  player.classList.toggle("playing", on);
  $("#play").textContent = song.error ? "file lagu tidak ditemukan" : on ? "pause" : "play";
};
const toggle = () => {
  if (song.paused || song.muted) {
    song.muted = false;
    song.play().catch(() => {});
    stopWaiting();
  } else song.pause();
};
disc.onclick = () => {
  if (moved) { moved = false; return; }
  panel.hidden = !panel.hidden;
};
$("#play").onclick = toggle;
volume.oninput = () => song.volume = volume.value;
song.volume = volume.value;
song.onplay = song.onpause = song.onvolumechange = sync;
song.onerror = () => $("#play").textContent = "file lagu tidak ditemukan";
addEventListener("resize", snap);
snap();

const hold = e => {
  if (!(content.contains(e.target) && content.scrollHeight > content.clientHeight)) e.preventDefault();
};
overlay.addEventListener("wheel", hold, {passive:false});
overlay.addEventListener("touchmove", hold, {passive:false});
addEventListener("keydown", e => {
  const step = {ArrowUp:-60, ArrowDown:60, PageUp:-300, PageDown:300, Home:-1e5, End:1e5}[e.key];
  if (!source || closing || !step) return;
  e.preventDefault();
  content.scrollBy(0, step);
});

const space = $("#space"), sc = space.getContext("2d");
const tints = ["255,255,255", "190,210,255", "255,205,225", "255,235,190"];
let stars = [], shooters = [], W = 0, H = 0, nextShoot = 2500;
const build = () => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  space.width = W * dpr;
  space.height = H * dpr;
  sc.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.min(260, Math.round(W * H / 5500));
  stars = Array.from({length:n}, () => {
    const z = Math.random();
    return {x:Math.random()*W, y:Math.random()*H, z, r:.4 + z*1.4, a:.35 + Math.random()*.65, p:Math.random()*6.28, s:.6 + Math.random()*1.8, c:tints[Math.random()*tints.length | 0]};
  });
};
const sky = t => {
  sc.clearRect(0, 0, W, H);
  for (const s of stars) {
    if (!calm) {
      s.x -= .03 + s.z * .1;
      if (s.x < -4) s.x = W + 4;
    }
    const y = ((s.y - scrollY * s.z * .12) % H + H) % H;
    const a = s.a * (calm ? 1 : .6 + .4 * Math.sin(t * .001 * s.s + s.p));
    sc.fillStyle = `rgba(${s.c},${a})`;
    sc.beginPath();
    sc.arc(s.x, y, s.r, 0, 6.2832);
    sc.fill();
    if (s.z > .8) {
      sc.fillStyle = `rgba(${s.c},${a * .14})`;
      sc.beginPath();
      sc.arc(s.x, y, s.r * 3.2, 0, 6.2832);
      sc.fill();
    }
  }
  if (calm) return;
  if (t > nextShoot) {
    shooters.push({x:W * (.25 + Math.random() * .75), y:Math.random() * H * .45, vx:-(7 + Math.random() * 4), vy:3 + Math.random() * 2.5, life:1});
    nextShoot = t + 4000 + Math.random() * 7000;
  }
  shooters = shooters.filter(m => m.life > 0);
  for (const m of shooters) {
    m.x += m.vx;
    m.y += m.vy;
    m.life -= .016;
    const g = sc.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
    g.addColorStop(0, `rgba(255,255,255,${m.life})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    sc.strokeStyle = g;
    sc.lineWidth = 1.6;
    sc.beginPath();
    sc.moveTo(m.x, m.y);
    sc.lineTo(m.x - m.vx * 9, m.y - m.vy * 9);
    sc.stroke();
  }
};
const loop = t => {
  sky(t);
  requestAnimationFrame(loop);
};
build();
calm ? sky(0) : requestAnimationFrame(loop);
addEventListener("resize", () => {
  if (innerWidth === W && Math.abs(innerHeight - H) < 150) return;
  build();
  if (calm) sky(0);
});

const unlock = ["pointerup", "touchend", "keydown", "click"];
const fail = err => err && err.name !== "NotAllowedError" && err.name !== "AbortError" && ($("#play").textContent = "gagal: " + err.name);
const startSong = e => {
  if (e.target.closest && e.target.closest("#play")) return;
  song.muted = false;
  song.play().then(stopWaiting).catch(fail);
};
unlock.forEach(t => addEventListener(t, startSong, true));
song.muted = true;
song.play().catch(() => {});ag.sy) > 7) moved = true;
  if (!moved) return;
  panel.hidden = true;
  x = e.clientX - drag.x;
  y = e.clientY - drag.y;
  place();
};
disc.onpointerup = disc.onpointercancel = () => { drag = null; snap(); };
const stopWaiting = () => unlock.forEach(t => removeEventListener(t, startSong, true));
const sync = () => {
  const on = !song.paused && !song.muted;
  player.classList.toggle("playing", on);
  $("#play").textContent = song.error ? "file lagu tidak ditemukan" : on ? "pause" : "play";
};
const toggle = () => {
  if (song.paused || song.muted) {
    song.muted = false;
    song.play().catch(() => {});
    stopWaiting();
  } else song.pause();
};
disc.onclick = () => {
  if (moved) { moved = false; return; }
  panel.hidden = !panel.hidden;
};
$("#play").onclick = toggle;
volume.oninput = () => song.volume = volume.value;
song.volume = volume.value;
song.onplay = song.onpause = song.onvolumechange = sync;
song.onerror = () => $("#play").textContent = "file lagu tidak ditemukan";
addEventListener("resize", snap);
snap();

const hold = e => {
  if (!(content.contains(e.target) && content.scrollHeight > content.clientHeight)) e.preventDefault();
};
overlay.addEventListener("wheel", hold, {passive:false});
overlay.addEventListener("touchmove", hold, {passive:false});
addEventListener("keydown", e => {
  const step = {ArrowUp:-60, ArrowDown:60, PageUp:-300, PageDown:300, Home:-1e5, End:1e5}[e.key];
  if (!source || closing || !step) return;
  e.preventDefault();
  content.scrollBy(0, step);
});

const space = $("#space"), sc = space.getContext("2d");
const tints = ["255,255,255", "190,210,255", "255,205,225", "255,235,190"];
let stars = [], shooters = [], W = 0, H = 0, nextShoot = 2500;
const build = () => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  space.width = W * dpr;
  space.height = H * dpr;
  sc.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.min(260, Math.round(W * H / 5500));
  stars = Array.from({length:n}, () => {
    const z = Math.random();
    return {x:Math.random()*W, y:Math.random()*H, z, r:.4 + z*1.4, a:.35 + Math.random()*.65, p:Math.random()*6.28, s:.6 + Math.random()*1.8, c:tints[Math.random()*tints.length | 0]};
  });
};
const sky = t => {
  sc.clearRect(0, 0, W, H);
  for (const s of stars) {
    if (!calm) {
      s.x -= .03 + s.z * .1;
      if (s.x < -4) s.x = W + 4;
    }
    const y = ((s.y - scrollY * s.z * .12) % H + H) % H;
    const a = s.a * (calm ? 1 : .6 + .4 * Math.sin(t * .001 * s.s + s.p));
    sc.fillStyle = `rgba(${s.c},${a})`;
    sc.beginPath();
    sc.arc(s.x, y, s.r, 0, 6.2832);
    sc.fill();
    if (s.z > .8) {
      sc.fillStyle = `rgba(${s.c},${a * .14})`;
      sc.beginPath();
      sc.arc(s.x, y, s.r * 3.2, 0, 6.2832);
      sc.fill();
    }
  }
  if (calm) return;
  if (t > nextShoot) {
    shooters.push({x:W * (.25 + Math.random() * .75), y:Math.random() * H * .45, vx:-(7 + Math.random() * 4), vy:3 + Math.random() * 2.5, life:1});
    nextShoot = t + 4000 + Math.random() * 7000;
  }
  shooters = shooters.filter(m => m.life > 0);
  for (const m of shooters) {
    m.x += m.vx;
    m.y += m.vy;
    m.life -= .016;
    const g = sc.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
    g.addColorStop(0, `rgba(255,255,255,${m.life})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    sc.strokeStyle = g;
    sc.lineWidth = 1.6;
    sc.beginPath();
    sc.moveTo(m.x, m.y);
    sc.lineTo(m.x - m.vx * 9, m.y - m.vy * 9);
    sc.stroke();
  }
};
const loop = t => {
  sky(t);
  requestAnimationFrame(loop);
};
build();
calm ? sky(0) : requestAnimationFrame(loop);
addEventListener("resize", () => {
  if (innerWidth === W && Math.abs(innerHeight - H) < 150) return;
  build();
  if (calm) sky(0);
});

const unlock = ["pointerup", "touchend", "keydown", "click"];
const fail = err => err && err.name !== "NotAllowedError" && err.name !== "AbortError" && ($("#play").textContent = "gagal: " + err.name);
const startSong = e => {
  if (e.target.closest && e.target.closest("#play")) return;
  song.muted = false;
  song.play().then(stopWaiting).catch(fail);
};
unlock.forEach(t => addEventListener(t, startSong, true));
song.muted = true;
song.play().catch(() => {});
