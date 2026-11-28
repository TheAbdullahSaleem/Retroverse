// Retroverse

// Paste the RSVP link here. Every button with data-rsvp uses it.
const RSVP_URL = "";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;
const store = {
  get: (k, d = null) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
const pick = (a) => a[(Math.random() * a.length) | 0];

if (touch) $(".note--computer").innerHTML = $(".note--computer").innerHTML.replace("click it", "tap it");

// little popup message at the bottom
const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

// ---------- sound (off unless you turn it on) ----------
let soundOn = store.get("rv-snd") === "1";
let actx;
function tone(freq, start, dur, type = "square", vol = 0.05) {
  const t = actx.currentTime + start;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function sfx(kind) {
  if (!soundOn) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
  } catch { return; }
  if (kind === "click") tone(880, 0, 0.05);
  if (kind === "key") tone(1200 + Math.random() * 300, 0, 0.015, "square", 0.02);
  if (kind === "tick") tone(220 + Math.random() * 440, 0, 0.03, "square", 0.03);
  if (kind === "coin") { tone(660, 0, 0.07); tone(1320, 0.07, 0.2); }
  if (kind === "thunk") { tone(140, 0, 0.12, "triangle", 0.12); tone(90, 0.1, 0.16, "triangle", 0.12); }
  if (kind === "error") tone(110, 0, 0.18, "square", 0.05);
  if (kind === "on") { tone(523, 0, 0.06); tone(659, 0.06, 0.06); tone(784, 0.12, 0.12); }
  if (kind === "done") [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.14));
}

$$("[data-toggle='snd']").forEach((b) => b.addEventListener("click", () => {
  soundOn = !soundOn;
  store.set("rv-snd", soundOn ? "1" : "0");
  $$("[data-toggle='snd']").forEach((x) => x.setAttribute("aria-pressed", String(soundOn)));
  if (soundOn) sfx("on");
}));
$$("[data-toggle='snd']").forEach((x) => x.setAttribute("aria-pressed", String(soundOn)));
document.addEventListener("click", (e) => { if (e.target.closest(".btn, .faq summary")) sfx("click"); });

// ---------- mobile menu ----------
(() => {
  const btn = $("#menuBtn");
  const panel = $("#menuPanel");
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.hidden = !open;
  };
  btn.addEventListener("click", () => set(panel.hidden));
  panel.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", (e) => { if (!panel.hidden && !e.target.closest(".menubar")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
})();

// ---------- RSVP ----------
function rsvp() {
  if (RSVP_URL) window.open(RSVP_URL, "_blank", "noopener");
  else toast("RSVP isn't open yet, check back soon!");
}
$$("[data-rsvp]").forEach((a) => {
  if (RSVP_URL) { a.href = RSVP_URL; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", (e) => { e.preventDefault(); rsvp(); });
});

// ---------- the computer in the hero ----------
const screen = (() => {
  const art = $("#heroArt");
  const head = $("#scrHead");
  const l1 = $("#screenLine1");
  const l2 = $("#screenLine2");
  const cursor = $("#cursor");
  const heads = { 1977: "RETRO BASIC 1977", 1984: "RETROVERSE 1984", 1992: "RETRO-DOS 5.0", 1999: "RETROVERSE 99" };
  const lines = [
    ["help", "TYPE HELP IN HERE"],
    ["build --era=1987", "OK"],
    ["rsvp", "SEE YOU SOON"],
  ];
  const place = (text, y) => { cursor.setAttribute("x", 114 + text.length * 8.1 + 2); cursor.setAttribute("y", y); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  (async () => {
    for (let i = 0; ; i++) {
      const [cmd, out] = lines[i % lines.length];
      l2.textContent = "";
      for (let n = 0; n <= cmd.length; n++) {
        l1.textContent = "> " + cmd.slice(0, n);
        place(l1.textContent, 133);
        await wait(reduceMotion ? 0 : 80 + Math.random() * 70);
      }
      await wait(400);
      l2.textContent = out;
      place(out, 155);
      await wait(2600);
    }
  })();

  function setEra(y) {
    if (!heads[y]) return false;
    art.dataset.era = y;
    head.textContent = heads[y];
    $$(".eras button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.era == y)));
    store.set("rv-era", String(y));
    return true;
  }
  $$(".eras button").forEach((b) => b.addEventListener("click", () => { setEra(b.dataset.era); sfx("tick"); }));
  setEra(store.get("rv-era", "1999"));
  return { setEra };
})();

// the floppy and the cassette can be dragged around
$$(".sticker").forEach((el) => {
  let sx = 0, sy = 0, ox = 0, oy = 0;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    sx = e.clientX - ox; sy = e.clientY - oy;
  });
  el.addEventListener("pointermove", (e) => {
    if (!el.classList.contains("dragging")) return;
    ox = e.clientX - sx; oy = e.clientY - sy;
    el.style.translate = `${ox}px ${oy}px`;
  });
  const up = () => el.classList.remove("dragging");
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
});

// ---------- ship checklist (remembers your ticks) ----------
(() => {
  const inputs = $$(".checklist input");
  const count = $("#checkCount");
  const saved = (store.get("rv-check", "") || "").split("");
  inputs.forEach((i, n) => { i.checked = saved[n] === "1"; });
  const update = (byUser) => {
    const n = inputs.filter((i) => i.checked).length;
    count.textContent = n;
    store.set("rv-check", inputs.map((i) => (i.checked ? "1" : "0")).join(""));
    if (byUser && n === inputs.length) { sfx("done"); toast("ready to ship!"); }
  };
  inputs.forEach((i) => i.addEventListener("change", () => { sfx("tick"); update(true); }));
  update(false);
})();

// ---------- idea button ----------
const ideaParts = {
  apps: [
    "a weather app", "a to-do list", "a group chat", "a music player", "a photo gallery",
    "a calculator", "a calendar", "a notes app", "a news feed", "a recipe book",
    "a habit tracker", "a map of your town", "a portfolio site", "a flashcard app", "a drawing app",
  ],
  platforms: [
    [1977, "on a green-screen terminal"],
    [1979, "that loads from a cassette tape"],
    [1981, "as a teletext page"],
    [1983, "on a 40-column text screen"],
    [1984, "in 1-bit black and white"],
    [1985, "as a BBS you dial into"],
    [1987, "in 16 colours"],
    [1989, "on a tiny green handheld screen"],
    [1990, "that prints out on a dot-matrix printer"],
    [1992, "as a Windows 3.1 program"],
    [1994, "on a pager"],
    [1997, "as a GeoCities page"],
    [1999, "in see-through Y2K plastic"],
  ],
};
function randomIdea() {
  const [y, p] = pick(ideaParts.platforms);
  return { year: y, text: `${pick(ideaParts.apps)} ${p}` };
}
(() => {
  const out = $("#ideaOut");
  const year = $("#ideaYear");
  let busy = false;
  $("#ideaBtn").addEventListener("click", () => {
    if (busy) return;
    busy = true;
    out.classList.add("rolling");
    let n = 0;
    const id = setInterval(() => {
      const idea = randomIdea();
      year.textContent = `It's ${idea.year}. Make:`;
      out.textContent = idea.text;
      sfx("tick");
      if (n++ >= (reduceMotion ? 0 : 8)) { clearInterval(id); out.classList.remove("rolling"); busy = false; }
    }, 60);
  });
})();

// ---------- cartridges: you have to blow on them first ----------
$$(".cart").forEach((c) => c.addEventListener("click", () => {
  c.classList.remove("blown"); void c.offsetWidth; c.classList.add("blown");
  sfx("thunk");
  const p = document.createElement("span");
  p.className = "puff";
  p.textContent = pick(["*fwoo*", "*fffff*", "*blows*"]);
  c.appendChild(p);
  setTimeout(() => p.remove(), 900);
}));

// ---------- pixel icons in the shop ----------
const COLORS = { "#": "#161210", w: "#fbf4e2", o: "#f5a50b", y: "#ffe14d", p: "#ec3b78", b: "#3b2f9a" };
const SPRITES = {
  handheld: [".##########.", "#wwwwwwwwww#", "#w########w#", "#w#bbbbbb#w#", "#w#bybbbb#w#", "#w#bbbbbb#w#", "#w########w#", "#wwwwwwwwww#", "#ww#wwwwwpw#", "#w###wwwwww#", "#ww#wwwpwww#", "#wwwwwwwwww#", "#wwwwoowwww#", ".##########."],
  keyboard: ["################", "#w#w#w#w#w#w#oo#", "#w#w#w#w#w#w#oo#", "################", "#ww#w#w#w#w#w#o#", "#ww#w#w#w#w#w#o#", "################", "#www#w#w#w#w#ww#", "#www#w#w#w#w#ww#", "################", "#ww#pppppppp#ww#", "#ww#pppppppp#ww#", "################"],
  camera: ["...#####........", "...#ooo#........", "################", "#wwwwwwwwwwwwpp#", "#wwwww####wwwww#", "#wwww#bbbb#wwww#", "#www#bbyybb#www#", "#www#bbyybb#www#", "#www#bbbbbb#www#", "#wwww#bbbb#wwww#", "#wwwww####wwwww#", "################"],
  cassette: ["################", "#oooooooooooooo#", "#oyyyyyyyyyyyyo#", "#oy##wwwwww##yo#", "#oy#b#wwww#b#yo#", "#oy##wwwwww##yo#", "#oyyyyyyyyyyyyo#", "#ooo########ooo#", "#oo#wwwwwwww#oo#", "################"],
  star: [".....#.....", "....#y#....", "...#yyy#...", "####yyy####", "#yyyyyyyyy#", ".#yyyyyyy#.", "..#yyyyy#..", ".#yyy#yyy#.", ".#yy#.#yy#.", "#y#.....#y#", "##.......##"],
  mystery: ["############", "#bbbbbbbbbb#", "#bbbyyyybbb#", "#bbyybbyybb#", "#bbbbbbyybb#", "#bbbbbyybbb#", "#bbbbyybbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "############"],
};
$$("[data-px]").forEach((canvas) => {
  const rows = SPRITES[canvas.dataset.px];
  canvas.width = 30;
  canvas.height = 18;
  const ctx = canvas.getContext("2d");
  const ox = ((30 - rows[0].length) / 2) | 0, oy = ((18 - rows.length) / 2) | 0;
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === ".") return;
    ctx.fillStyle = COLORS[c];
    ctx.fillRect(ox + x, oy + y, 1, 1);
  }));
});

// ---------- fade sections in as you scroll ----------
(() => {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { threshold: 0.12 });
  els.forEach((e) => io.observe(e));
})();

// ---------- the terminal ----------
(() => {
  const dlg = $("#term");
  const out = $("#termOut");
  const form = $("#termForm");
  const input = $("#termIn");
  const scr = $("#termScreen");
  const history = [];
  let hIdx = 0;
  let started = false;

  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const print = (html = "") => { out.insertAdjacentHTML("beforeend", html + "\n"); scr.scrollTop = scr.scrollHeight; };
  const go = (id) => { dlg.close(); setTimeout(() => $(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }), 60); };

  const commands = {
    help: () => print(
`<span class="y">things you can type:</span>
  about     what is this
  how       how it works
  idea      give me an idea
  era 1984  change the screen (1977, 1984, 1992, 1999)
  faq       quick answers
  rsvp      sign up
  dir       look around
  cls       clear the screen
  exit      close this`),
    about: () => print("Retroverse is a Hack Club YSWS. Make something that feels old,\nship it, get real retro gear for your hours."),
    how: () => print("1. build it (with Hackatime running)\n2. ship it (GitHub + a demo link)\n3. get tapes, spend them in the shop"),
    idea: () => { const i = randomIdea(); print(`It's ${i.year}. Make <span class="y">${esc(i.text)}</span>.`); },
    faq: () => print("who:  13 to 18\ncost: free\nwhen: soon, type rsvp"),
    rsvp: () => { print(RSVP_URL ? "opening..." : "RSVP isn't open yet. soon!"); rsvp(); },
    dir: () => print(
` Directory of C:\\

README   TXT     1,987
IDEAS    BAS     4,096
SHIP     EXE    65,536
        3 file(s)  640K free`),
    type: (f) => {
      if (f.startsWith("readme")) commands.about();
      else if (f.startsWith("ideas")) print('10 PRINT "BUILD SOMETHING"\n20 GOTO 10');
      else { print("File not found"); sfx("error"); }
    },
    era: (arg) => { if (screen.setEra(String(parseInt(arg, 10)))) print("ok, screen changed."); else print("try: era 1977, era 1984, era 1992 or era 1999"); },
    goto: (arg) => { const ids = { about: "#about", how: "#how", ideas: "#ideas", shop: "#shop", faq: "#faq" }; if (ids[arg]) go(ids[arg]); else print("try: goto ideas"); },
    shop: () => go("#shop"),
    ideas: () => commands.idea(),
    ls: () => commands.dir(),
    cat: (f) => commands.type(f),
    ver: () => print("RETRO-DOS 5.0"),
    whoami: () => print("you, probably"),
    sudo: () => { print("this is DOS. there is no sudo."); sfx("error"); },
    cls: () => { out.innerHTML = ""; },
    clear: () => commands.cls(),
    exit: () => dlg.close(),
  };

  function run(line) {
    print(`<span class="d">C:\\&gt;</span>${esc(line)}`);
    const [cmd, ...rest] = line.trim().split(/\s+/);
    if (!cmd) return;
    const fn = commands[cmd.toLowerCase()];
    if (fn) fn(rest.join(" ").toLowerCase());
    else { print("Bad command or file name"); sfx("error"); }
  }

  function open() {
    if (!dlg.showModal) return;
    dlg.showModal();
    if (!started) {
      started = true;
      print('<span class="y">RETRO-DOS 5.0</span>\nType <span class="y">help</span> to see what you can do.\n');
    }
    setTimeout(() => input.focus(), 30);
  }

  $$("[data-open-terminal]").forEach((b) => b.addEventListener("click", open));
  $("#termClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  scr.addEventListener("click", () => input.focus());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    if (v.trim()) { history.push(v); hIdx = history.length; }
    run(v);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
    else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
    else if (e.key.length === 1) sfx("key");
  });
})();
