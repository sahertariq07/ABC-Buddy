/* ABC Buddy: one engine, two language pairs (see config.js in each app folder) */
(async () => {
"use strict";
const {p:P, s:S2, T, T2} = CFG;
const AUTHOR = "Saher Tariq";
/* on GitHub Pages the address tells us which repository to send bug reports to */
const gh = location.hostname.match(/^([\w-]+)\.github\.io$/), repo = location.pathname.split("/")[1];
const issues = gh && repo ? `https://github.com/${gh[1]}/${repo}/issues` : "";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COL = ["#c2413b","#2563b8","#0f766e","#6d4bc3","#a85d00","#b83270","#2f7d32"];
const col = i => COL[((i % COL.length) + COL.length) % COL.length];
const toTop = () => { if (innerWidth < 840) scrollTo({top: 0, behavior: "smooth"}); };
const newId = prefix => prefix + Date.now().toString(36);
const actions = (del, label = T.del) => `<p class="msg"></p><div class="row">${del ? `<button class="btn" data-del>🗑️ ${label}</button>` : ""}<button class="btn" data-x>${T.cancel}</button><button class="btn go" data-ok>${T.save}</button></div>`;
/* first tap asks, second tap confirms */
const confirmed = b => b.dataset.sure ? true : (b.dataset.sure = 1, b.textContent = T.sure, false);
const rnd = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const anim = (el, c) => { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const urdu = S2 === "ur";
const sHTML = (t, tag = "span", cls = "") => t ? `<${tag} class="${cls} ${urdu ? "ur" : ""}" lang="${S2}">${esc(t)}</${tag}>` : "";
const upper = s => s.toLocaleUpperCase(P);
const first = s => upper((s || "").charAt(0));
const clean = (s, lang) => String(s || "").replace(lang === "ur" ? /[^\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF\u200C\u200D ]/g : /[^A-Za-zÆØÅæøåÉéÈèÜüÖöÄä0-9 '()\-]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);

/* ---------- storage (kept separate for each app) ---------- */
const NS = "abcb3-" + CFG.id, STORES = ["words","cats","nums","letters","rec"];
const M = {words:{}, cats:{}, nums:{}, letters:{}, rec:{}};
const local = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(NS + "." + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(NS + "." + k, JSON.stringify(v)); return true; } catch { return false; } }
};
let idb = null;
try {
  idb = await new Promise((res, rej) => {
    const r = indexedDB.open(NS, 1);
    r.onupgradeneeded = () => STORES.forEach(n => r.result.objectStoreNames.contains(n) || r.result.createObjectStore(n));
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  for (const s of STORES) await new Promise((res, rej) => {
    const c = idb.transaction(s).objectStore(s).openCursor();
    c.onsuccess = () => { const x = c.result; if (x) { M[s][x.key] = x.value; x.continue(); } else res(); };
    c.onerror = () => rej(c.error);
  });
} catch { idb = null; STORES.forEach(s => M[s] = local.get("db." + s, {})); }
navigator.storage?.persist?.().catch(() => {});
async function save(store, key, val) {
  const prev = M[store][key];
  if (val == null) delete M[store][key]; else M[store][key] = val;
  try {
    if (idb) await new Promise((res, rej) => {
      const tx = idb.transaction(store, "readwrite"), os = tx.objectStore(store);
      val == null ? os.delete(key) : os.put(val, key);
      tx.oncomplete = res; tx.onerror = tx.onabort = () => rej(tx.error);
    });
    else if (!local.set("db." + store, M[store])) throw 0;
  } catch {
    if (prev === undefined) delete M[store][key]; else M[store][key] = prev;
    alert(T.full); throw new Error("full");
  }
}

/* ---------- data ---------- */
const imgOf = o => o && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o.img || "") ? o.img : null;
let cats = [], words = [];
function compute() {
  cats = DATA.CATS.map(([id, en, nb, ur, icon]) => {
    const o = M.cats[id] || {}, d = {en, nb, ur};
    return o.hidden ? null : {id, a: o.a || d[P], b: o.b ?? d[S2], icon: o.icon || icon, builtin: true};
  }).filter(Boolean);
  Object.entries(M.cats).filter(([id, o]) => id.startsWith("c-") && o.a).sort((x, y) => x[1].t - y[1].t)
    .forEach(([id, o]) => cats.push({id, a: o.a, b: o.b || "", icon: o.icon || "⭐"}));
  const mine = Object.entries(M.words).filter(([id, o]) => id.startsWith("u-") && o.a && (o.emoji || imgOf(o)))
    .sort((x, y) => y[1].t - x[1].t).map(([id, o]) => ({id, a: o.a, b: o.b || "", emoji: o.emoji || "", img: imgOf(o), cat: o.cat || ""}));
  const own = new Set(mine.map(w => w.a.toLowerCase()));
  const starter = DATA.WORDS.map(d => {
    const id = "b-" + d.en, o = M.words[id] || {};
    if (o.hidden) return null;
    return {id, a: o.a || d[P], b: o.b ?? d[S2], emoji: d.e, img: imgOf(o), cat: o.cat ?? d.c, builtin: true};
  }).filter(w => w && !own.has(w.a.toLowerCase()));
  words = [...mine, ...starter];
}
compute();
const LET = DATA.LETTERS[P].map(([L, a, b, e]) => ({L, a, b: urdu || P === "nb" ? b : "", emoji: e}));
function letterEntry(i) {
  const d = LET[i], id = M.letters[d.L]?.word, w = id && words.find(x => x.id === id);
  return w && first(w.a) === d.L ? {...w, L: d.L} : {...d, img: null};
}
let nums = [];
function computeNums() {
  const map = new Map();
  for (let n = 1; n <= 20; n++) map.set(n, {n, img: imgOf(M.nums["n" + n])});
  Object.values(M.nums).forEach(o => { if (Number.isInteger(o.n) && o.n >= 0 && o.n <= 9999 && !map.has(o.n)) map.set(o.n, {n: o.n, img: imgOf(o), custom: true}); });
  nums = [...map.values()].sort((a, b) => a.n - b.n);
}
computeNums();
const pic = w => w.img ? `<img src="${w.img}" alt="">` : esc(w.emoji);

/* ---------- speech: your recording first, then the device voice ---------- */
const ss = window.speechSynthesis;
const set = Object.assign({pitch: 1.15, rate: .85, gap: 600, voice: {}}, local.get("set", {}));
let voices = [], seq = 0, audio = null;
const voicesFor = l => voices.filter(v => (l === "nb" ? /^(nb|no|nn)([-_]|$)/i : new RegExp("^" + l + "([-_]|$)", "i")).test(v.lang));
const voiceFor = l => { const list = voicesFor(l); return list.find(v => v.name === set.voice[l]) || list.find(v => /premium|enhanced|natural/i.test(v.name)) || list.find(v => v.lang.replace("_","-") === CFG.voice[l]) || list.find(v => /google|samantha|daniel|nora/i.test(v.name)) || list[0]; };
if (ss) { const load = () => voices = ss.getVoices(); load(); ss.addEventListener?.("voiceschanged", load); }
const recKey = (t, l) => l + "|" + String(t).toLowerCase().replace(/[.!?]/g, "").trim();
function stop() { seq++; ss?.cancel(); audio?.pause(); }
function say(parts, onPart) {
  stop();
  const my = seq;
  const list = parts.map(([t, l], i) => ({t, l: l || P, i})).filter(x => x.t);
  let k = 0;
  const next = () => {
    if (my !== seq || k >= list.length) return;
    const x = list[k++], rec = M.rec[recKey(x.t, x.l)];
    let done = false, timer;
    const fin = () => { if (done) return; done = true; clearTimeout(timer); setTimeout(next, set.gap); };
    onPart?.(x.i);
    if (rec) { audio = new Audio(rec); audio.onended = audio.onerror = fin; audio.play().catch(fin); timer = setTimeout(fin, 9000); return; }
    const v = voiceFor(x.l);
    if (!ss || (x.l === "ur" && !v)) { done = true; setTimeout(next, 250); return; }
    const u = new SpeechSynthesisUtterance(String(x.t));
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = CFG.voice[x.l];
    u.rate = set.rate; u.pitch = set.pitch; u.onend = u.onerror = fin;
    timer = setTimeout(fin, 2000 + String(x.t).length * 120 / set.rate);
    ss.speak(u);
  };
  next();
}
let ac;
function tone(fs, type = "sine") {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1; o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .28); });
  } catch {}
}
function confetti() {
  for (let i = 0; i < 24; i++) { const c = document.createElement("span"); c.className = "cf"; c.style.background = col(i);
    c.style.setProperty("--x", Math.random() * 360 - 180 + "px"); c.style.setProperty("--y", -Math.random() * 320 - 30 + "px"); c.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
    document.body.append(c); setTimeout(() => c.remove(), 1150); }
}
const STICKERS = "🦄 🚀 🐼 🌈 🦖 🍭 🐙 🎈 🏰 🐬 🦁 ⚽ 🎨 🚒 🦋 🍉 🐧 👑 🛸 🐯 🎸 🌻 🐢 🏆".split(" ");
let stars = local.get("stars", 0);
function reward() {
  stars++; local.set("stars", stars); $("#stars").textContent = stars; anim($("#starChip"), "pop");
  tone([523, 659, 784, 1047]); confetti();
  if (stars % 5 === 0 && STICKERS[stars / 5 - 1]) { const d = dialog(`<div style="text-align:center"><h2>${T.newSticker}</h2><div class="pop" style="font-size:120px">${STICKERS[stars / 5 - 1]}</div><button class="btn go wide" data-x>${T.done}</button></div>`); setTimeout(() => d.remove(), 4000); }
}

/* ---------- page ---------- */
const TABS = [["letters","🔤"],["numbers","🔢"],["words","🧸"],["draw","✏️"],["games","🎮"]];
const second = k => T2[k] ? `<small class="${urdu ? "ur" : ""}" lang="${S2}">${T2[k]}</small>` : "";
document.body.innerHTML = `
<header class="top wrap"><h1 class="logo"><b>A</b><b>B</b><b>C</b> Buddy</h1>
 <span class="btn chip" id="starChip">⭐ <span id="stars">${stars}</span></span>
 <button class="btn round" id="openSet" aria-label="${T.settings}">⚙️</button></header>
<main class="wrap">${TABS.map(([id], i) => `<section id="${id}"${i ? " hidden" : ""}></section>`).join("")}</main>
<nav class="tabs">${TABS.map(([id, ic], i) => `<button class="tab${i ? "" : " on"}" data-v="${id}"><i>${ic}</i>${T[id]}${second(id)}</button>`).join("")}</nav>`;

function dialog(html) {
  const o = document.createElement("div"); o.className = "ov";
  o.innerHTML = `<div class="sheet card" role="dialog" aria-modal="true">${html}</div>`;
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-x]")) o.dispatchEvent(new Event("close")), o.remove(); });
  document.body.append(o); return o;
}
function swipe(el, prev, next) {
  let x = null;
  el.addEventListener("touchstart", e => x = e.touches[0].clientX, {passive: true});
  el.addEventListener("touchend", e => { if (x == null) return; const d = e.changedTouches[0].clientX - x; x = null; if (Math.abs(d) > 60) (d < 0 ? next : prev)(); }, {passive: true});
}
const heroButtons = (a, label, change, changeLabel) => `<div class="row"><button class="btn round" data-a="prev" aria-label="${T.prev}">◀</button><button class="btn big" data-a="${a}">${label}</button><button class="btn round" data-a="next" aria-label="${T.next}">▶</button></div>
  <div class="row"><button class="btn" data-a="${change}">${changeLabel}</button><button class="btn" data-a="rec">🎙️ ${T.record}</button></div>`;
/* the arrows and swipes of a big card */
function browse(el, go, other) {
  el.onclick = e => { const a = e.target.closest("[data-a],[data-c]"); if (a?.dataset.a === "prev") go(-1); else if (a?.dataset.a === "next") go(1); else other(a?.dataset || {}, a); };
  swipe(el, () => go(-1), () => go(1));
}

/* ---------- letters ---------- */
let li = 0;
$("#letters").innerHTML = `<div class="two"><div class="card hero" id="lh"></div><div class="grid" id="lg">${LET.map((d, i) => `<button class="tile" data-i="${i}" style="--c:${col(i)}">${d.L}</button>`).join("")}</div></div>`;
function showLetter(i, speak) {
  li = (i + LET.length) % LET.length; const e = letterEntry(li), h = $("#lh");
  h.style.setProperty("--hc", col(li));
  h.innerHTML = `<div class="big-l">${e.L}<small>${e.L.toLocaleLowerCase(P)}</small></div><div class="pic">${pic(e)}</div><div class="w1">${esc(e.a)}</div>${sHTML(e.b, "div", "w2")}
   ${heroButtons("say", "🔊 " + T.say, "change", "✏️ " + T.changeWord)}`;
  $$("#lg .tile").forEach((t, j) => t.classList.toggle("on", j === li));
  if (speak) { anim(h, "pop"); sayLetter(); }
}
function sayLetter() {
  const e = letterEntry(li); anim($("#lh .pic"), "wig");
  say([[e.L + "."], [e.a + "!"], [e.b, S2]], k => anim($(["#lh .big-l", "#lh .w1", "#lh .w2"][k]), "pop"));
}
$("#lg").onclick = e => { const t = e.target.closest(".tile"); if (!t) return; showLetter(+t.dataset.i, true); toTop(); };
browse($("#lh"), d => showLetter(li + d, true), ({a}) => {
  if (a === "change") pickWord(); else if (a === "rec") { const x = letterEntry(li); recorder([[x.a, P], [x.b, S2]]); } else sayLetter();
});
function pickWord() {
  const d = LET[li], list = words.filter(w => first(w.a) === d.L && w.a.toLowerCase() !== d.a.toLowerCase());
  const o = dialog(`<h2>${T.changeWord}: ${d.L}</h2><div class="sg">${[{...d, id: ""}, ...list].map(w => `<button class="wc" data-id="${esc(w.id)}"><i>${pic(w)}</i>${esc(w.a)}</button>`).join("")}</div>
    <p class="row"><button class="btn go" data-own>📷 ${T.ownPhoto}</button><button class="btn" data-add>＋ ${T.addWord}</button><button class="btn" data-x>${T.cancel}</button></p>`);
  o.addEventListener("click", async e => {
    const b = e.target.closest("[data-id]");
    if (b) { o.remove(); await save("letters", d.L, b.dataset.id ? {word: b.dataset.id} : null); showLetter(li, true); }
    else if (e.target.closest("[data-add]")) { o.remove(); wordEditor(null, d.L); }
    else if (e.target.closest("[data-own]")) { o.remove(); const now = letterEntry(li); wordEditor(words.find(w => w.a.toLowerCase() === now.a.toLowerCase()), d.L, now); }
  });
}

/* ---------- numbers ---------- */
let ni = 0;
const OBJ = "🍎 🐟 ⭐ 🎈 🐥 🌸 🚗 🍓 🐞 ⚽".split(" ");
$("#numbers").innerHTML = `<div class="two"><div class="card hero" id="nh" style="--hc:#2563b8"></div><div>
 <div class="grid" id="ng"></div><p class="row"><button class="btn go" id="nAll">🔊 ${T.countAll}</button><button class="btn" id="nAdd">＋ ${T.addNumber}</button></p></div></div>`;
function renderNums() { $("#ng").innerHTML = nums.map((x, i) => `<button class="tile" data-i="${i}" style="--c:${col(i)}">${x.n}</button>`).join(""); }
function showNum(i, speak) {
  ni = (i + nums.length) % nums.length; const x = nums[ni], h = $("#nh");
  h.style.setProperty("--hc", col(ni + 1));
  const things = x.img ? `<img src="${x.img}" alt="">` : x.n <= 30 ? Array.from({length: x.n}, () => `<span class="o">${OBJ[x.n % 10]}</span>`).join(" ") : "";
  h.innerHTML = `<div class="big-l">${x.n}</div><div class="pic" style="font-size:${x.n > 10 ? 30 : 44}px;line-height:1.5">${things}</div><div class="w1">${NUMBERS[P](x.n)}</div>${sHTML(NUMBERS[S2](x.n), "div", "w2")}
   ${heroButtons("count", "☝️ " + T.count, "change", "📷 " + T.changePic)}`;
  $$("#ng .tile").forEach((t, j) => t.classList.toggle("on", j === ni));
  if (speak) { anim(h, "pop"); sayNum(); }
}
function sayNum() { const n = nums[ni].n; say([[NUMBERS[P](n)], [NUMBERS[S2](n), S2]]); }
function countUp() {
  const n = nums[ni].n, o = $$("#nh .o");
  if (!o.length) return sayNum();
  o.forEach(x => x.style.opacity = .3);
  say([...o.map((_, k) => [NUMBERS[P](k + 1)]), [NUMBERS[P](n) + "!"], [NUMBERS[S2](n), S2]], k => { if (o[k]) { o[k].style.opacity = 1; o[k].style.display = "inline-block"; anim(o[k], "pop"); tone([300 + k * 25]); } });
}
$("#ng").onclick = e => { const t = e.target.closest(".tile"); if (!t) return; showNum(+t.dataset.i, true); toTop(); };
browse($("#nh"), d => showNum(ni + d, true), ({a}) => {
  const n = nums[ni].n;
  if (a === "count") countUp(); else if (a === "change") numEditor(nums[ni]); else if (a === "rec") recorder([[NUMBERS[P](n), P], [NUMBERS[S2](n), S2]]); else sayNum();
});
$("#nAll").onclick = () => say(nums.slice(0, 100).map(x => [NUMBERS[P](x.n)]), k => showNum(k, false));
$("#nAdd").onclick = () => numEditor(null);

/* ---------- words ---------- */
let cur = "b-cat", curCat = "all";
const visible = () => words.filter(w => curCat === "all" || w.cat === curCat);
const curWord = () => words.find(w => w.id === cur) || words[0];
$("#words").innerHTML = `<div class="two"><div class="card hero" id="wh" style="--hc:#0f766e"></div><div>
 <p><button class="btn go wide big" id="addW">＋ ${T.addWord}</button></p><div class="chips" id="cats"></div><div id="list"></div></div></div>`;
function showWord(speak) {
  const w = curWord(), h = $("#wh"); if (!w) { h.innerHTML = T.empty; return; } cur = w.id;
  h.style.setProperty("--hc", col(words.indexOf(w) + 2));
  h.innerHTML = `<div class="pic" data-a="say">${pic(w)}</div><div class="row">${[...w.a].map(c => c === " " ? " " : `<button class="btn" data-c="${esc(c)}" style="min-width:46px;padding:0 8px;font-size:28px">${esc(c)}</button>`).join("")}</div>${sHTML(w.b, "div", "w2")}
   ${heroButtons("spell", "🔤 " + T.spell, "edit", "✏️ " + T.change)}`;
  $$("#list .wc").forEach(x => x.classList.toggle("on", x.dataset.id === cur));
  if (speak) { anim($("#wh .pic"), "wig"); sayWord(w); }
}
function renderWords() {
  if (curCat !== "all" && !cats.find(c => c.id === curCat)) curCat = "all";
  $("#cats").innerHTML = `<button class="btn${curCat === "all" ? " go" : ""}" data-c="all">🔤 ${T.all}</button>` +
    cats.map(c => `<button class="btn${curCat === c.id ? " go" : ""}" data-c="${esc(c.id)}">${esc(c.icon)} ${esc(c.a)} ${sHTML(c.b)}</button>`).join("") + `<button class="btn" data-c="new">＋ ${T.newCat}</button>`;
  const chip = w => `<button class="wc" data-id="${esc(w.id)}"><i>${pic(w)}</i>${esc(w.a)}${sHTML(w.b, "small")}</button>`;
  const v = visible(), mine = v.filter(w => w.id.startsWith("u-")), st = v.filter(w => !w.id.startsWith("u-"));
  $("#list").innerHTML = (curCat !== "all" ? `<p><button class="btn" data-editcat>✏️ ${T.editCat}</button></p>` : "") +
    (v.length ? "" : `<p>${T.empty}</p>`) + (mine.length ? `<h2>${T.mine}</h2><div class="sg">${mine.map(chip).join("")}</div>` : "") + (st.length ? `<h2>${T.starter}</h2><div class="sg">${st.map(chip).join("")}</div>` : "");
}
$("#cats").onclick = e => {
  const c = e.target.closest("[data-c]")?.dataset.c; if (!c) return;
  if (c === "new") return catEditor(null);
  curCat = c; if (visible().length && !visible().includes(curWord())) cur = visible()[0].id;
  renderWords(); showWord(false);
  const k = cats.find(x => x.id === c); say(k ? [[k.a], [k.b, S2]] : [[T.all]]);
};
$("#list").onclick = e => {
  if (e.target.closest("[data-editcat]")) return catEditor(cats.find(c => c.id === curCat));
  const b = e.target.closest(".wc"); if (b) { cur = b.dataset.id; showWord(true); toTop(); }
};
function step(d) { const v = visible().length ? visible() : words; cur = v[(Math.max(0, v.indexOf(curWord())) + d + v.length) % v.length].id; showWord(true); }
const sayWord = w => say([[w.a + "!"], [w.b, S2]]);
browse($("#wh"), step, ({a, c}, button) => {
  const w = curWord(); if (!w) return;
  if (c) { anim(button, "pop"); say([[upper(c) + "."]]); }
  else if (a === "edit") wordEditor(w);
  else if (a === "rec") recorder([[w.a, P], [w.b, S2]]);
  else if (a === "say") showWord(true);
  else if (a === "spell") { const l = $$("#wh [data-c]"); say([...l.map(x => [upper(x.dataset.c) + "."]), [w.a + "!"], [w.b, S2]], k => anim(l[k], "pop")); }
});
$("#addW").onclick = () => wordEditor(null);
function refresh() { compute(); computeNums(); renderNums(); showNum(Math.min(ni, nums.length - 1), false); renderWords(); showWord(false); showLetter(li, false); }

/* ---------- editors ---------- */
function toJpeg(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * s; c.height = im.height * s;
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .82)); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(); }; im.src = url;
  });
}
const photoHTML = `<div class="prev"></div><div class="row"><label class="btn">📷 ${T.camera}<input class="file" type="file" accept="image/*"></label><button class="btn" data-paste>📋 ${T.paste}</button><button class="btn" data-nophoto>✖ ${T.remove}</button></div>`;
function photoPicker(o, state) {
  const off = o.querySelector("[data-nophoto]");
  const draw = () => { o.querySelector(".prev").innerHTML = state.img ? `<img src="${state.img}" alt="">` : esc(state.emoji); off.hidden = !(state.img && state.emoji); };
  off.onclick = () => { state.img = null; draw(); };
  const msg = t => o.querySelector(".msg").textContent = t;
  const use = async f => { if (!f) return; try { state.img = await toJpeg(f); msg(""); draw(); } catch { msg(T.badPic); } };
  o.querySelector("input[type=file]").onchange = e => use(e.target.files[0]);
  o.querySelector("[data-paste]").onclick = async () => {
    try { for (const item of await navigator.clipboard.read()) { const t = item.types.find(t => t.startsWith("image/")); if (t) return use(await item.getType(t)); } } catch {}
    msg(T.noPaste);
  };
  o.addEventListener("paste", e => use([...e.clipboardData.files][0]));
  draw();
}
const EMO = {}; DATA.WORDS.forEach(d => { EMO[d.en] = EMO[d.nb] = d.e; }); LET.forEach(d => EMO[d.a] = d.emoji);
function wordEditor(w, forL, preset) {
  const from = w || preset;
  const state = {img: from?.img || null, emoji: from?.emoji || ""};
  const o = dialog(`<h2>${w ? T.change : T.addWord}${forL ? ": " + forL : ""}</h2>
   <label class="l">${T.wordP}</label><input class="field" id="eA" maxlength="30" value="${esc(from?.a)}" lang="${P}">
   <label class="l">${T.wordS}</label><input class="field ${urdu ? "ur" : ""}" id="eB" maxlength="30" value="${esc(from?.b)}" lang="${S2}">
   <label class="l">${T.picture}</label>${photoHTML}
   <label class="l">${T.category}</label><select class="field" id="eC"><option value="">${T.noCat}</option>${cats.map(c => `<option value="${esc(c.id)}">${esc(c.icon + " " + c.a)}</option>`).join("")}</select>
   ${actions(w)}`);
  const q = s => o.querySelector(s), msg = t => q(".msg").textContent = t;
  q("#eC").value = w?.cat ?? (curCat === "all" ? "" : curCat);
  photoPicker(o, state);
  q("#eA").oninput = () => { const e = EMO[q("#eA").value.trim().toLowerCase()]; if (!state.img && !w) { state.emoji = e || ""; q(".prev").textContent = state.emoji; } };
  let busy = false;
  o.addEventListener("click", async e => {
    if (e.target.closest("[data-del]")) {
      if (!confirmed(e.target.closest("[data-del]"))) return;
      await save("words", w.id, w.builtin ? {hidden: true} : null); o.remove(); refresh();
    } else if (e.target.closest("[data-ok]") && !busy) {
      const a = clean(q("#eA").value, P), b = clean(q("#eB").value, S2);
      if (!a) return msg(T.needWord);
      if (forL && first(a) !== forL) return msg(T.mustStart + " " + forL);
      if (words.some(x => x.a.toLowerCase() === a.toLowerCase() && x.id !== w?.id)) return msg(T.exists);
      if (!state.img && !state.emoji) return msg(T.needPic);
      busy = true;
      const id = w?.id || newId("u-");
      await save("words", id, {a, b, emoji: state.emoji, img: state.img, cat: q("#eC").value, t: M.words[id]?.t || Date.now()});
      if (forL) await save("letters", forL, {word: id});
      o.remove(); cur = id; refresh(); if (forL) showLetter(li, true); else showWord(true);
    }
  });
}
function numEditor(x) {
  const state = {img: x?.img || null, emoji: x ? "" : "🔢"};  // numbers use the dialog's own Remove button
  const o = dialog(`<h2>${x ? T.changePic + ": " + x.n : T.addNumber}</h2>${x ? "" : `<label class="l">${T.number}</label><input class="field" id="eN" inputmode="numeric" maxlength="4">`}
    ${photoHTML}${actions(x && (x.img || x.custom), x?.custom ? T.del : T.remove)}`);
  photoPicker(o, state);
  o.addEventListener("click", async e => {
    const del = e.target.closest("[data-del]");
    if (!del && !e.target.closest("[data-ok]")) return;
    const v = x ? String(x.n) : o.querySelector("#eN").value.trim();
    if (!/^\d{1,4}$/.test(v)) return o.querySelector(".msg").textContent = T.number;
    const n = +v;
    if (!x && !state.img && nums.some(y => y.n === n)) return o.querySelector(".msg").textContent = T.exists;
    await save("nums", "n" + n, del || (n >= 1 && n <= 20 && !state.img) ? null : {n, img: state.img});
    o.remove(); refresh(); const k = nums.findIndex(y => y.n === n); showNum(k < 0 ? 0 : k, true);
  });
}
const ICONS = "⭐ 👪 🐶 🍎 🥕 🍞 🚗 🌳 ✋ 🧸 ⚽ 📚 👕 🏠 🎨 🎵 ❤️ 🏫 🕌 🎁".split(" ");
function catEditor(c) {
  let icon = c?.icon || "⭐";
  const o = dialog(`<h2>${c ? T.editCat : T.newCat}</h2><label class="l">${T.name}</label><input class="field" id="cA" maxlength="24" value="${esc(c?.a)}">
   <label class="l">${T.wordS}</label><input class="field ${urdu ? "ur" : ""}" id="cB" maxlength="24" value="${esc(c?.b)}">
   <p class="icons">${[...new Set([icon, ...ICONS])].map(i => `<button data-ic="${esc(i)}" class="${i === icon ? "on" : ""}">${esc(i)}</button>`).join("")}</p>
   ${actions(c)}`);
  o.addEventListener("click", async e => {
    const ic = e.target.closest("[data-ic]"), del = e.target.closest("[data-del]");
    if (ic) { icon = ic.dataset.ic; o.querySelectorAll("[data-ic]").forEach(b => b.classList.toggle("on", b === ic)); }
    else if (del) { if (!confirmed(del)) return; await save("cats", c.id, c.builtin ? {hidden: true} : null); curCat = "all"; o.remove(); refresh(); }
    else if (e.target.closest("[data-ok]")) {
      const a = clean(o.querySelector("#cA").value, P); if (!a) return o.querySelector(".msg").textContent = T.needWord;
      const id = c?.id || newId("c-");
      await save("cats", id, {a, b: clean(o.querySelector("#cB").value, S2), icon, t: M.cats[id]?.t || Date.now()});
      curCat = id; o.remove(); refresh();
    }
  });
}
function recorder(items) {
  stop();
  let mr = null, stream = null;
  const list = items.filter(([t]) => t);
  const o = dialog(`<h2>🎙️ ${T.recTitle}</h2><p class="note">${T.recHint}</p><div id="recs"></div><p class="msg"></p><button class="btn go wide" data-x>${T.done}</button>`);
  const stopMic = () => { if (mr?.state === "recording") mr.stop(); stream?.getTracks().forEach(t => t.stop()); stream = null; };
  o.addEventListener("close", stopMic);
  const draw = () => o.querySelector("#recs").innerHTML = list.map(([t, l], i) => `<label class="l ${l === "ur" ? "ur" : ""}">${esc(t)}</label><div class="row">
    <button class="btn" data-r="${i}">${T.recStart}</button>${M.rec[recKey(t, l)] ? `<button class="btn" data-p="${i}">${T.play}</button><button class="btn" data-d="${i}">${T.remove}</button>` : ""}</div>`).join("");
  draw();
  o.addEventListener("click", async e => {
    const r = e.target.closest("[data-r]"), pl = e.target.closest("[data-p]"), d = e.target.closest("[data-d]");
    if (pl) say([list[+pl.dataset.p]]);
    if (d) { await save("rec", recKey(...list[+d.dataset.d]), null); draw(); }
    if (!r) return;
    if (mr?.state === "recording") return mr.stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio: true});
      if (!o.isConnected) return stopMic();
      const chunks = [], key = recKey(...list[+r.dataset.r]);
      mr = new MediaRecorder(stream);
      mr.ondataavailable = ev => chunks.push(ev.data);
      mr.onstop = () => { stream?.getTracks().forEach(t => t.stop()); const f = new FileReader(); f.onload = async () => { await save("rec", key, f.result); if (o.isConnected) draw(); }; f.readAsDataURL(new Blob(chunks, {type: mr.mimeType})); };
      mr.start(); r.textContent = T.recStop;
      const me = mr; setTimeout(() => { if (me.state === "recording") me.stop(); }, 6000);
    } catch { o.querySelector(".msg").textContent = T.noMic; }
  });
}

/* ---------- draw ---------- */
let dmode = "upper", di = 0, guide, ink, mask, hits, total, good, pts, solved, last;
const glyphs = () => dmode === "digits" ? [..."0123456789"] : LET.map(d => dmode === "lower" ? d.L.toLocaleLowerCase(P) : d.L);
const SIZE = 500, GRID = 10;
$("#draw").innerHTML = `<div class="row">${["upper","lower","digits"].map(m => `<button class="btn" data-m="${m}">${T[m]}</button>`).join("")}</div>
 <p style="text-align:center;font-weight:600">${T.trace}</p><div class="pad card"><canvas width="500" height="500" id="cG"></canvas><canvas width="500" height="500" id="cI"></canvas></div>
 <div class="meter"><i></i></div><div class="row"><button class="btn round" data-a="prev">◀</button><button class="btn round" data-a="clear" aria-label="${T.clear}">🧽</button><button class="btn round" data-a="say" aria-label="${T.say}">🔊</button><button class="btn round" data-a="next">▶</button></div>`;
guide = $("#cG").getContext("2d"); ink = $("#cI").getContext("2d");
function newTrace() {
  const g = glyphs(); di = (di + g.length) % g.length; const ch = g[di];
  const m = document.createElement("canvas"); m.width = m.height = SIZE; const mx = m.getContext("2d");
  const paint = (x, style) => { x.clearRect(0, 0, SIZE, SIZE); x.fillStyle = style; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = "700 360px Fredoka, system-ui, sans-serif";
    const t = x.measureText(ch); x.fillText(ch, SIZE / 2, SIZE / 2 + (t.actualBoundingBoxAscent - t.actualBoundingBoxDescent) / 2); };
  paint(mx, "#000"); paint(guide, "rgba(120,130,160,.35)"); ink.clearRect(0, 0, SIZE, SIZE);
  const d = mx.getImageData(0, 0, SIZE, SIZE).data; mask = new Set(); hits = new Set(); total = good = 0; solved = false; last = null;
  for (let y = GRID / 2; y < SIZE; y += GRID) for (let x = GRID / 2; x < SIZE; x += GRID) if (d[(y * SIZE + x) * 4 + 3] > 128) mask.add(x + "," + y);
  $(".meter i").style.width = "0";
  $$("#draw [data-m]").forEach(b => b.classList.toggle("go", b.dataset.m === dmode));
}
const sayGlyph = () => say([dmode === "digits" ? [NUMBERS[P](di)] : [upper(glyphs()[di]) + "."]]);
function mark(x, y) {
  total++; let near = false;
  const R = 34;
  for (let gy = Math.floor((y - R) / GRID) * GRID + GRID / 2; gy <= y + R; gy += GRID)
    for (let gx = Math.floor((x - R) / GRID) * GRID + GRID / 2; gx <= x + R; gx += GRID)
      if (Math.hypot(gx - x, gy - y) <= R && mask.has(gx + "," + gy)) { near = true; hits.add(gx + "," + gy); }
  if (near) good++;
}
function drawTo(e) {
  const r = $("#cI").getBoundingClientRect(), x = (e.clientX - r.left) * SIZE / r.width, y = (e.clientY - r.top) * SIZE / r.height;
  ink.lineCap = "round"; ink.lineWidth = 34; ink.strokeStyle = col(di + 1);
  const [lx, ly] = last || [x, y];
  ink.beginPath(); ink.moveTo(lx, ly); ink.lineTo(x + .1, y); ink.stroke();
  const steps = Math.max(1, Math.hypot(x - lx, y - ly) / 12 | 0);
  for (let i = 1; i <= steps; i++) mark(lx + (x - lx) * i / steps, ly + (y - ly) * i / steps);
  last = [x, y];
  const done = mask.size ? hits.size / mask.size : 0;
  $(".meter i").style.width = Math.min(100, done / .85 * 100) + "%";
  if (!solved && done >= .85 && good / total > .7) { solved = true; reward(); sayGlyph(); }
}
$("#cI").onpointerdown = e => { $("#cI").setPointerCapture(e.pointerId); last = null; drawTo(e); };
$("#cI").onpointermove = e => { if (last) drawTo(e); };
$("#cI").onpointerup = $("#cI").onpointercancel = () => last = null;
$("#draw").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.m) { dmode = b.dataset.m; di = 0; } else if (b.dataset.a === "prev") di--; else if (b.dataset.a === "next") di++;
  if (b.dataset.a !== "say") newTrace();
  if (b.dataset.a !== "clear") sayGlyph();
});

/* ---------- games ---------- */
let gameTimers = [], round = 0;
const later = (f, ms) => { const r = round; gameTimers.push(setTimeout(() => r === round && f(), ms)); };
function clearGame() { round++; gameTimers.forEach(clearTimeout); gameTimers = []; }
const G = $("#games");
const head = (q, again) => `<p><button class="btn" data-menu>⬅ ${T.menu}</button></p><div class="card q"><div>${q}</div><button class="btn round" data-again aria-label="${T.say}">🔊</button></div>`;
let replay = () => {};
function menu() {
  clearGame();
  const items = [["findIt","🔎",findIt],["balloons","🎈",balloons],["memory","🃏",memory],["build","🧩",build]];
  G.innerHTML = `<div class="menu">${items.map(([k, ic], i) => `<button data-g="${i}" style="--c:${col(i + 1)}"><i>${ic}</i>${T[k]}<span class="sub ${urdu ? "ur" : ""}">${T2[k]}</span></button>`).join("")}</div>
   <h2>${T.stickers}</h2><p class="note">${T.stickerHint}</p><div class="stick">${STICKERS.map((s, i) => `<span>${i < Math.floor(stars / 5) ? s : "❔"}</span>`).join("")}</div>`;
  G.onclick = e => { const b = e.target.closest("[data-g]"); if (b) items[+b.dataset.g][2](); };
}
function gameClicks(onTap) {
  G.onclick = e => { if (e.target.closest("[data-menu]")) { stop(); return menu(); } if (e.target.closest("[data-again]")) return replay(); onTap(e); };
}
/* shuffled words, one per picture, so two grandmas never look like the same answer twice */
function distinctWords() { const seen = new Set(); return shuffle([...words]).filter(w => { const k = w.img || w.emoji; return !seen.has(k) && !!seen.add(k); }); }
function findIt() {
  clearGame(); let target, opts, text, speech, busy = false;
  const pictured = distinctWords();
  const kind = rnd(["letter","letter","num","count","start", ...(pictured.length >= 4 ? ["word","word"] : [])]);
  if (kind === "letter") { opts = shuffle([...LET]).slice(0, 4); target = rnd(opts); text = `${T.findLetter} <b>${target.L}</b>`; speech = [[`${T.findLetter} ${target.L}!`]]; }
  else if (kind === "word") { opts = pictured.slice(0, 4); target = rnd(opts); text = `${T.find} <b>${esc(target.a)}</b> ${sHTML(target.b, "div")}`; speech = [[`${T.find} ${target.a}!`], [target.b, S2]]; }
  else if (kind === "start") { opts = shuffle(LET.map((_, i) => letterEntry(i)).filter(e => first(e.a) === e.L)).slice(0, 4); target = rnd(opts); text = `${T.startsWith} <b>${target.L}</b>?`; speech = [[`${T.startsWith} ${target.L}?`]]; }
  else { opts = shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0, 4); target = rnd(opts); text = kind === "num" ? `${T.findNumber} <b>${target}</b>` : `${T.howMany}<div>${OBJ[target % 10].repeat(target)}</div>`; speech = [[kind === "num" ? `${T.findNumber} ${NUMBERS[P](target)}!` : T.howMany]]; }
  const face = o => kind === "letter" ? o.L : kind === "word" || kind === "start" ? pic(o) : o;
  G.innerHTML = head(text) + `<div class="opts">${opts.map((o, i) => `<button class="opt" data-k="${i}" style="--c:${col(i)}">${face(o)}</button>`).join("")}</div><p class="fb" aria-live="polite"></p>`;
  replay = () => say(speech); replay();
  gameClicks(e => {
    const b = e.target.closest(".opt"); if (!b || busy) return;
    if (opts[+b.dataset.k] === target) { busy = true; b.classList.add("yes"); const c = rnd(CFG.cheer); G.querySelector(".fb").textContent = c; reward(); say([[c]]); later(findIt, 2200); }
    else { b.classList.add("no"); tone([220, 180], "triangle"); G.querySelector(".fb").textContent = T.tryAgain; say([[T.tryAgain]]); }
  });
}
function balloons() {
  clearGame();
  const pool = Math.random() < .65 ? LET.map(d => d.L) : ["1","2","3","4","5","6","7","8","9"];
  const target = rnd(pool); let got = 0, n = 0;
  G.innerHTML = head(`${T.pop} <b>${target}</b> <span id="bScore"></span>`) + `<div class="sky"></div>`;
  const sky = G.querySelector(".sky"), score = () => $("#bScore").textContent = "★".repeat(got) + "☆".repeat(5 - got);
  score(); replay = () => say([[`${T.pop} ${target}!`]]); replay();
  const spawn = () => {
    const b = document.createElement("button"), v = n++ % 3 === 0 ? target : rnd(pool);
    b.className = "bal"; b.textContent = v; b.dataset.v = v; b.style.setProperty("--c", col(n)); b.style.setProperty("--d", 6 + Math.random() * 3 + "s");
    b.style.left = `calc(${(n * 37) % 100}% - ${(n * 37) % 100 * .9}px)`; b.onanimationend = () => b.remove();
    sky.append(b); later(spawn, 900);
  };
  spawn();
  gameClicks(e => {
    const b = e.target.closest(".bal"); if (!b || b.classList.contains("burst") || got >= 5) return;
    if (b.dataset.v === target) {
      b.classList.add("burst"); got++; score(); tone([700, 1000], "square"); setTimeout(() => b.remove(), 260);
      if (got === 5) { clearGame(); sky.innerHTML = `<div style="text-align:center;padding-top:30%;font-size:34px;color:#17233f"><b>${T.youWin}</b><br><br><button class="btn go big" data-next>${T.again}</button></div>`; reward(); say([[T.youWin]]); }
    } else { anim(b, "wig"); tone([200], "triangle"); }
  });
  const base = G.onclick; G.onclick = e => e.target.closest("[data-next]") ? balloons() : base(e);
}
function memory() {
  clearGame();
  const pool = distinctWords().slice(0, 6);
  if (!pool.length) return menu();
  const cards = shuffle([...pool, ...pool]); let open = [], found = 0, busy = false;
  G.innerHTML = head(T.memory) + `<div class="mem">${cards.map((_, i) => `<button class="mc" data-k="${i}">?</button>`).join("")}</div><p class="fb"></p>`;
  replay = () => say([[T.memory]]);
  gameClicks(e => {
    if (e.target.closest("[data-next]")) return memory();
    const b = e.target.closest(".mc"); if (!b || busy || b.classList.contains("up") || b.classList.contains("done")) return;
    const w = cards[+b.dataset.k]; b.classList.add("up"); b.innerHTML = pic(w); open.push([b, w]); sayWord(w);
    if (open.length < 2) return;
    const [[b1, w1], [b2, w2]] = open; open = [];
    if (w1 === w2) { b1.classList.add("done"); b2.classList.add("done"); tone([660, 880]); if (++found === pool.length) { G.querySelector(".fb").innerHTML = `${T.youWin} <button class="btn go" data-next>${T.again}</button>`; reward(); } }
    else { busy = true; later(() => { [b1, b2].forEach(x => { x.classList.remove("up"); x.textContent = "?"; }); busy = false; }, 1500); }
  });
}
function build() {
  clearGame();
  const w = rnd(words.filter(w => /^\p{L}{2,7}$/u.test(w.a))) || words[0];
  if (!w) return menu();
  const need = [...upper(w.a)].filter(c => c !== " "); let at = 0;
  const tiles = shuffle([...need]); if (tiles.join("") === need.join("")) tiles.reverse();
  G.innerHTML = head(`${T.build} ${sHTML(w.b, "div")}`) + `<div class="pic" style="text-align:center">${pic(w)}</div><div class="slots">${need.map(() => `<div class="slot"></div>`).join("")}</div>
    <div class="row">${tiles.map((c, i) => `<button class="tile" data-l="${esc(c)}" style="--c:${col(i)};width:62px">${esc(c)}</button>`).join("")}</div>`;
  replay = () => sayWord(w); replay();
  gameClicks(e => {
    const b = e.target.closest("[data-l]"); if (!b || at >= need.length) return;
    if (b.dataset.l !== need[at]) { anim(b, "wig"); tone([200], "triangle"); return; }
    const s = G.querySelectorAll(".slot")[at++]; s.textContent = b.dataset.l; s.classList.add("f"); b.style.visibility = "hidden";
    if (at < need.length) say([[b.dataset.l + "."]]);
    else { reward(); say([[rnd(CFG.cheer)], [w.a], [w.b, S2]]); later(build, 3500); }
  });
}

/* ---------- tabs ---------- */
$(".tabs").onclick = e => {
  const t = e.target.closest(".tab"); if (!t) return;
  stop(); clearGame();
  $$(".tab").forEach(x => x.classList.toggle("on", x === t));
  TABS.forEach(([id]) => $("#" + id).hidden = id !== t.dataset.v);
  scrollTo(0, 0);
  if (t.dataset.v === "games") menu();
  if (t.dataset.v === "draw") { newTrace(); sayGlyph(); }
};

/* ---------- updates from GitHub ---------- */
const getVersion = async () => { const r = await fetch("../version.json?t=" + Date.now(), {cache: "no-store"}); if (!r.ok) throw 0; return (await r.json()).version; };
let version = local.get("version", null);
getVersion().then(v => local.set("version", version = v)).catch(() => {});
async function checkUpdate() {
  try {
    const v = await getVersion();
    if (!version) version = v;
    if (v === version) return "same";
    if (!$(".update")) { const b = document.createElement("div"); b.className = "update card"; b.innerHTML = `<span>✨ ${T.updateReady}</span><button class="btn go">${T.updateNow}</button>`; b.lastChild.onclick = async () => {
      const files = ["./", "config.js", "../shared/data.js", "../shared/numbers.js", "../shared/app.js", "../shared/style.css"];
      await Promise.all(files.map(f => fetch(f, {cache: "reload"}).catch(() => {})));
      location.reload();
    }; document.body.append(b); }
    return "new";
  } catch { return "offline"; }
}
addEventListener("online", checkUpdate);
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else checkUpdate(); });
setInterval(checkUpdate, 30 * 60000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

/* ---------- settings and backup ---------- */
const langName = {en: P === "nb" ? "Engelsk" : "English", nb: "Norsk", ur: "Urdu"};
$("#openSet").onclick = () => {
  stop();
  const sel = l => { const v = voicesFor(l), c = voiceFor(l); return `<label class="l">${langName[l]} ${T.voice}</label><select class="field" data-l="${l}" ${v.length ? "" : "disabled"}>${v.length ? v.map(x => `<option ${x === c ? "selected" : ""}>${esc(x.name)}</option>`).join("") : `<option>${T.noVoice}</option>`}</select>`; };
  const o = dialog(`<h2>${T.settings}</h2>${sel(P)}${sel(S2)}
   <label class="l">${T.style}</label><div class="row">${[[1,"clearV"],[1.15,"kidV"],[1.4,"littleV"]].map(([v, k]) => `<button class="btn${set.pitch === v ? " go" : ""}" data-pitch="${v}">${T[k]}</button>`).join("")}</div>
   <label class="l">${T.speed}</label><input type="range" id="sR" min=".6" max="1.2" step=".05" value="${set.rate}">
   <label class="l">${T.pause}</label><input type="range" id="sG" min="200" max="1500" step="100" value="${set.gap}">
   <p><button class="btn" data-test>🔊 ${T.test}</button></p>
   <h2>${T.backup}</h2><p class="note">${T.backupNote}</p><div class="row"><button class="btn" data-bk>${T.saveBackup}</button><label class="btn">${T.restoreBackup}<input class="file" type="file" accept=".json,application/json"></label></div>
   <p><button class="btn wide" data-bring>${T.bringBack}</button></p>
   <p><button class="btn wide" data-up>🔄 ${T.checkUpdate}</button></p>
   <p class="msg" aria-live="polite"></p>
   <h2>${T.about}</h2><p>${T.aboutText}</p><p class="note">${T.version} ${esc(version || "–")}<br>© 2026 ${AUTHOR}. ${T.rights}</p>
   <p><a href="../LICENSE.txt" target="_blank">${T.licence}</a>${issues ? ` · <a href="${issues}" target="_blank" rel="noopener">${T.report}</a>` : ""}</p>
   <button class="btn go wide" data-x>${T.done}</button>`);
  const msg = t => o.querySelector(".msg").textContent = t;
  const keep = () => local.set("set", set), test = () => { const e = letterEntry(0); say([[e.a], [e.b, S2]]); };
  o.querySelectorAll("select").forEach(s => s.onchange = () => { set.voice[s.dataset.l] = s.value; keep(); test(); });
  o.querySelector("#sR").oninput = e => { set.rate = +e.target.value; keep(); };
  o.querySelector("#sG").oninput = e => { set.gap = +e.target.value; keep(); };
  o.querySelector("input[type=file]").onchange = async e => {
    try { const n = await restore(JSON.parse(await e.target.files[0].text())); refresh(); $("#stars").textContent = stars; msg(T.restored + " " + n); }
    catch { msg(T.badFile); }
    e.target.value = "";
  };
  o.addEventListener("click", async e => {
    const pb = e.target.closest("[data-pitch]");
    if (pb) { set.pitch = +pb.dataset.pitch; keep(); o.querySelectorAll("[data-pitch]").forEach(b => b.classList.toggle("go", b === pb)); test(); }
    if (e.target.closest("[data-test]")) test();
    if (e.target.closest("[data-up]")) { const r = await checkUpdate(); msg(r === "same" ? T.upToDate : r === "offline" ? T.offline : T.updateReady); }
    if (e.target.closest("[data-bring]")) {
      for (const s of ["words","cats"]) for (const [id, v] of Object.entries(M[s])) if (v.hidden) await save(s, id, null);
      refresh(); msg("✓");
    }
    if (e.target.closest("[data-bk]")) {
      const file = new File([JSON.stringify({app: NS, stars, data: M})], `abc-buddy-${CFG.id}-backup.json`, {type: "application/json"});
      try { if (navigator.canShare?.({files: [file]})) return await navigator.share({files: [file]}); } catch (err) { if (err.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove();
    }
  });
};
/* accepts backups from this app, and from the earlier "Norsk og Urdu" app (Norsk app only) */
async function restore(j) {
  const old = j.app === "abc-buddy-norsk-urdu" && P === "nb";
  if (!j.data || (j.app !== NS && !old)) throw 0;
  let data = j.data;
  if (old) {
    const byNb = Object.fromEntries(DATA.WORDS.map(d => [d.nb, d]));
    const newId = id => id.startsWith("b-") && byNb[id.slice(2)] ? "b-" + byNb[id.slice(2)].en : id;
    data = {nums: j.data.nums, words: {}, cats: {}, letters: {}};
    for (const [id, v] of Object.entries(j.data.words || {}))
      data.words[newId(id)] = v.hidden ? {hidden: true} : {a: v.no, b: byNb[String(v.no).toLowerCase()]?.en || "", emoji: v.emoji || byNb[id.slice(2)]?.e || "", img: v.img, cat: v.cat ?? byNb[id.slice(2)]?.c ?? "", t: v.t};
    for (const [id, v] of Object.entries(j.data.cats || {}))
      data.cats[id] = v.hidden ? {hidden: true} : {a: v.name, b: DATA.CATS.find(c => c[0] === id)?.[1] || "", icon: v.icon, t: v.t};
    for (const [k, v] of Object.entries(j.data.letters || {})) data.letters[k] = {word: newId(String(v.word))};
  }
  let n = 0;
  for (const s of STORES) for (const [k, v] of Object.entries(data[s] || {})) {
    if (s === "rec" ? !/^data:(audio|video)\/[\w.+-]+(;[\w=.,+-]+)*;base64,/.test(v) : !v || typeof v !== "object") continue;
    if (v.a != null) { v.a = clean(v.a, P); v.b = v.b == null ? v.b : clean(v.b, S2); }
    if (v.emoji) v.emoji = String(v.emoji).slice(0, 12);
    if (v.icon) v.icon = String(v.icon).slice(0, 12);
    await save(s, k, v); n++;
  }
  if (+j.stars > stars) { stars = Math.floor(+j.stars); local.set("stars", stars); }
  return n;
}

/* ---------- start ---------- */
renderNums(); showNum(0, false); renderWords(); showWord(false); showLetter(0, false);
const hello = dialog(`<div class="hello"><h2 class="logo"><b>A</b><b>B</b><b>C</b> Buddy</h2><div class="em">🐒 🚗 🐱</div><p style="font-size:22px;font-weight:600">${T.hello}</p>${sHTML(T.helloS, "p")}<button class="btn go big wide" data-x>▶ ${T.start}</button></div>`);
hello.addEventListener("close", () => say([[T.hello], [T.helloS, S2]]));
})();
