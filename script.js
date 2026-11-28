/* =========================================================
   RETROVERSE
   ========================================================= */

// >>> Paste your RSVP link here. Every [data-rsvp] button uses it. <<<
const RSVP_URL = "";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;
const store = {
  get: (k, d = null) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

/* ---------- Touch-friendly wording ---------- */
if (touch) {
  $(".computer-btn__hint").textContent = "tap the screen to type ↵";
  $(".footer__hint").innerHTML = "psst: tap the computer up top and type <b>help</b>";
}

/* ---------- Toast ---------- */
const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- Chip sounds (square waves, only ever after a tap or click) ---------- */
let soundOn = store.get("rv-snd") !== "0";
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
  switch (kind) {
    case "click": tone(880, 0, 0.05); break;
    case "key": tone(1200 + Math.random() * 300, 0, 0.015, "square", 0.02); break;
    case "tick": tone(220 + Math.random() * 440, 0, 0.03, "square", 0.03); break;
    case "coin": tone(660, 0, 0.07); tone(1320, 0.07, 0.25); break;
    case "open": tone(520, 0, 0.05); tone(780, 0.05, 0.08); break;
    case "close": tone(780, 0, 0.05); tone(520, 0.05, 0.08); break;
    case "insert": tone(140, 0, 0.12, "triangle", 0.12); tone(90, 0.1, 0.18, "triangle", 0.12); tone(1046, 0.32, 0.12); break;
    case "pick": tone(330, 0, 0.04, "square", 0.04); break;
    case "drop": tone(196, 0, 0.08, "triangle", 0.1); break;
    case "error": tone(110, 0, 0.18, "square", 0.05); break;
    case "on": tone(523, 0, 0.06); tone(659, 0.06, 0.06); tone(784, 0.12, 0.12); break;
    case "win": [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.14)); break;
    case "cheat": [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.1)); break;
  }
}

/* ---------- CRT + sound toggles (menu bar and mobile menu share them) ---------- */
(function toggles() {
  const state = { crt: store.get("rv-crt") === "1", snd: soundOn };
  const paint = () => {
    document.documentElement.classList.toggle("crt", state.crt);
    $$("[data-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(state[b.dataset.toggle])));
  };
  $$("[data-toggle]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.toggle;
    state[k] = !state[k];
    if (k === "snd") { soundOn = state.snd; store.set("rv-snd", soundOn ? "1" : "0"); if (soundOn) sfx("on"); }
    else { store.set("rv-crt", state.crt ? "1" : "0"); sfx("click"); }
    paint();
  }));
  paint();
})();

/* ---------- Mobile menu ---------- */
(function menu() {
  const btn = $("#menuBtn");
  const panel = $("#menuPanel");
  const set = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.hidden = !open;
  };
  btn.addEventListener("click", () => { const open = panel.hidden; set(open); sfx(open ? "open" : "close"); });
  panel.addEventListener("click", (e) => { if (e.target.closest("a, .menu-panel__term")) set(false); });
  document.addEventListener("click", (e) => { if (!panel.hidden && !e.target.closest(".menubar")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
})();

/* ---------- RSVP buttons ---------- */
function rsvp() {
  if (RSVP_URL) { window.open(RSVP_URL, "_blank", "noopener"); return true; }
  toast("▶ RSVP opens soon. Stay tuned!");
  return false;
}
$$("[data-rsvp]").forEach((a) => {
  if (RSVP_URL) { a.href = RSVP_URL; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", (e) => { e.preventDefault(); rsvp(); });
});

/* click sounds for plain buttons and links */
document.addEventListener("click", (e) => {
  if (e.target.closest(".btn:not(#ideaBtn), .menubar__nav a, .menu-panel a")) sfx("click");
});
$$(".faq details").forEach((d) => d.addEventListener("toggle", () => sfx(d.open ? "open" : "close")));

/* ---------- Boot screen (once per session) ---------- */
(function boot() {
  const el = $("#boot");
  let seen = false;
  try { seen = sessionStorage.getItem("rv-booted"); sessionStorage.setItem("rv-booted", "1"); } catch {}
  if (reduceMotion || seen) return;

  if (touch) $("#bootSkip").textContent = "tap to skip";
  const out = $("#bootText");
  const lines = [
    "RETROVERSE BIOS v1.0",
    '<span class="pk">(C) 198X HACK CLUB</span>',
    "",
    'MEMORY TEST ........ 640K <span class="ok">OK</span>',
    'DETECTING TEENS .... <span class="ok">FOUND</span>',
    'MOUNTING FLOPPY .... <span class="ok">OK</span>',
    "",
    "C:\\> SHIP.EXE",
  ];
  el.classList.add("on");
  document.documentElement.style.overflow = "hidden";

  let done = false;
  const timers = [];
  const end = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    el.classList.add("off");
    setTimeout(() => {
      el.classList.remove("on", "off");
      document.documentElement.style.overflow = "";
    }, 460);
  };
  lines.forEach((_, n) => timers.push(setTimeout(() => {
    out.innerHTML = lines.slice(0, n + 1).join("\n") + '<span class="cur">_</span>';
  }, 250 + n * 160)));
  timers.push(setTimeout(end, 250 + lines.length * 160 + 550));
  el.addEventListener("click", end);
  addEventListener("keydown", end, { once: true });
})();

/* ---------- Menu bar clock ---------- */
(function clock() {
  const el = $("#clock");
  const draw = () => {
    const d = new Date();
    let h = d.getHours();
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    el.textContent = `${h}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
  };
  draw();
  setInterval(draw, 10_000);
})();

/* ---------- The computer: typing loop + year switcher ---------- */
const screen = (function screen() {
  const art = $("#heroArt");
  const head = $("#scrHead");
  const l1 = $("#screenLine1");
  const l2 = $("#screenLine2");
  const cursor = $("#cursor");
  const computer = $(".computer");
  const heads = { 1977: "RETRO BASIC 1977", 1984: "RETROVERSE 1984", 1992: "RETRO-DOS 5.0", 1999: "RETROVERSE 99" };
  const lines = [
    ["ship_it.exe", "LOADING... OK"],
    ["build --era=1987", "4 COLOURS. NO REGRETS."],
    ["insert disk 2", "READING TAPE..."],
    ["rsvp", "SEE YOU IN THE 80s"],
  ];
  const charW = 8.1;
  const place = (text, y) => { cursor.setAttribute("x", 114 + text.length * charW + 2); cursor.setAttribute("y", y); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  (async function run() {
    for (let i = 0; ; i++) {
      const [cmd, out] = lines[i % lines.length];
      l2.textContent = "";
      for (let n = 0; n <= cmd.length; n++) {
        const t = "> " + cmd.slice(0, n);
        l1.textContent = t;
        place(t, 133);
        await wait(reduceMotion ? 0 : 70 + Math.random() * 60);
      }
      await wait(350);
      l2.textContent = out;
      place(out, 155);
      await wait(2200);
    }
  })();

  function setEra(y, quiet) {
    if (!heads[y]) return false;
    art.dataset.era = y;
    head.textContent = heads[y];
    $$(".eras button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.era == y)));
    computer.classList.remove("flick"); void computer.getBBox(); computer.classList.add("flick");
    if (!quiet) sfx("tick");
    store.set("rv-era", String(y));
    return true;
  }
  $$(".eras button").forEach((b) => b.addEventListener("click", () => setEra(b.dataset.era)));
  setEra(store.get("rv-era", "1999"), true);
  return { setEra, eras: Object.keys(heads) };
})();

/* ---------- Draggable stickers ---------- */
(function stickers() {
  $$(".sticker").forEach((el) => {
    let sx = 0, sy = 0, ox = 0, oy = 0;
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
      sx = e.clientX - ox; sy = e.clientY - oy;
      sfx("pick");
    });
    el.addEventListener("pointermove", (e) => {
      if (!el.classList.contains("dragging")) return;
      ox = e.clientX - sx; oy = e.clientY - sy;
      el.style.translate = `${ox}px ${oy}px`;
    });
    const up = () => { if (el.classList.contains("dragging")) { el.classList.remove("dragging"); sfx("drop"); } };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  });
})();

/* ---------- Title letters hop in a wave ---------- */
(function title() {
  if (reduceMotion) return;
  const letters = $$(".title span");
  const wave = () => letters.forEach((l, i) => setTimeout(() => {
    l.classList.remove("hop"); void l.offsetWidth; l.classList.add("hop");
  }, i * 60));
  let first = true;
  try { first = !sessionStorage.getItem("rv-waved"); sessionStorage.setItem("rv-waved", "1"); } catch {}
  setTimeout(wave, first ? 2400 : 400);
  setInterval(wave, 9000);
  if (touch) letters.forEach((l) => l.addEventListener("click", () => { l.classList.remove("hop"); void l.offsetWidth; l.classList.add("hop"); sfx("tick"); }));
})();

/* ---------- Sparkle cursor trail over the hero (very 1998) ---------- */
(function sparkles() {
  if (reduceMotion || touch) return;
  const hero = $(".hero");
  const colors = ["#f5a50b", "#ec3b78", "#3b2f9a", "#ffe14d"];
  let last = 0;
  hero.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - last < 45) return;
    last = now;
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = e.clientX - 6 + "px";
    s.style.top = e.clientY - 6 + "px";
    s.style.setProperty("--sc", colors[(Math.random() * colors.length) | 0]);
    s.style.setProperty("--dx", ((Math.random() * 30 - 15) | 0) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  });
})();

/* ---------- Ship checklist ---------- */
(function checklist() {
  const box = $(".checklist");
  const inputs = $$("input", box);
  const count = $("#checkCount");
  const saved = (store.get("rv-check", "") || "").split("");
  inputs.forEach((i, n) => { i.checked = saved[n] === "1"; });
  const update = (fromUser) => {
    const n = inputs.filter((i) => i.checked).length;
    count.textContent = n;
    box.classList.toggle("done", n === inputs.length);
    store.set("rv-check", inputs.map((i) => (i.checked ? "1" : "0")).join(""));
    if (fromUser && n === inputs.length) { sfx("win"); toast("★ READY TO SHIP ★"); }
  };
  inputs.forEach((i) => i.addEventListener("change", () => { sfx(i.checked ? "open" : "close"); update(true); }));
  update(false);
})();

/* ---------- Idea machine: a modern app, reborn on old hardware ---------- */
const ideaParts = {
  apps: [
    "a weather app", "a to-do list", "a group chat", "a music player", "a photo gallery",
    "a calculator", "a calendar", "a notes app", "a step counter", "a news feed",
    "a recipe book", "a habit tracker", "a password manager", "a dating sim", "a map of your town",
    "a portfolio site", "a flashcard app", "a drawing app",
  ],
  platforms: [
    [1977, "on a green-phosphor terminal"],
    [1979, "that loads from a cassette tape, screech included"],
    [1981, "as a teletext page with blocky colour graphics"],
    [1983, "squeezed onto a 40-column text screen"],
    [1984, "in 1-bit black and white on a 9-inch screen"],
    [1985, "as a BBS you dial into at 2400 baud"],
    [1987, "in the 16 colours of EGA"],
    [1989, "on a four-shade green handheld LCD"],
    [1990, "that prints its output on a dot-matrix printer"],
    [1992, "as a Windows 3.1 program with grey 3D buttons"],
    [1994, "on a pager that only shows numbers"],
    [1996, "on a keychain LCD with three buttons"],
    [1997, "as a GeoCities page with a MIDI soundtrack"],
    [1999, "in translucent Y2K plastic with a chrome logo"],
  ],
};
const pick = (a) => a[(Math.random() * a.length) | 0];
function randomIdea() {
  const [y, p] = pick(ideaParts.platforms);
  return { year: y, text: `${pick(ideaParts.apps)} ${p}.` };
}
(function ideas() {
  const out = $("#ideaOut");
  const year = $("#ideaYear");
  const btn = $("#ideaBtn");
  let busy = false;
  btn.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    sfx("coin");
    out.classList.add("rolling");
    let n = 0;
    const spins = reduceMotion ? 0 : 12;
    const id = setInterval(() => {
      const idea = randomIdea();
      year.textContent = `It's ${idea.year}. Build:`;
      out.textContent = idea.text;
      if (n++ >= spins) { clearInterval(id); out.classList.remove("rolling"); busy = false; }
      else sfx("tick");
    }, 70);
  });
})();

/* ---------- Cartridges: blow on them first ---------- */
(function carts() {
  const lines = ["*fwoo*", "*blows dust off*", "*fffff*", "*click*"];
  $$(".cart").forEach((c) => c.addEventListener("click", () => {
    c.classList.remove("blown"); void c.offsetWidth; c.classList.add("blown");
    sfx("insert");
    const p = document.createElement("span");
    p.className = "puff";
    p.textContent = pick(lines);
    c.appendChild(p);
    setTimeout(() => p.remove(), 900);
    setTimeout(() => toast(`▶ LOADED: ${c.dataset.name.toUpperCase()}`), 450);
  }));
})();

/* ---------- Pixel-art shop icons ---------- */
const PALETTE = { "#": "#161210", w: "#fbf4e2", o: "#f5a50b", y: "#ffe14d", p: "#ec3b78", b: "#3b2f9a", l: "#f7a3c3" };
const SPRITES = {
  handheld: [
    ".##########.", "#wwwwwwwwww#", "#w########w#", "#w#bbbbbb#w#", "#w#bybbbb#w#", "#w#bbbbbb#w#", "#w########w#",
    "#wwwwwwwwww#", "#ww#wwwwwpw#", "#w###wwwwww#", "#ww#wwwpwww#", "#wwwwwwwwww#", "#wwwwoowwww#", ".##########.",
  ],
  keyboard: [
    "################", "#w#w#w#w#w#w#oo#", "#w#w#w#w#w#w#oo#", "################", "#ww#w#w#w#w#w#o#", "#ww#w#w#w#w#w#o#",
    "################", "#www#w#w#w#w#ww#", "#www#w#w#w#w#ww#", "################", "#ww#pppppppp#ww#", "#ww#pppppppp#ww#", "################",
  ],
  camera: [
    "...#####........", "...#ooo#........", "################", "#wwwwwwwwwwwwpp#", "#wwwww####wwwww#", "#wwww#bbbb#wwww#",
    "#www#bbyybb#www#", "#www#bbyybb#www#", "#www#bbbbbb#www#", "#wwww#bbbb#wwww#", "#wwwww####wwwww#", "################",
  ],
  cassette: [
    "################", "#oooooooooooooo#", "#oyyyyyyyyyyyyo#", "#oy##wwwwww##yo#", "#oy#b#wwww#b#yo#",
    "#oy##wwwwww##yo#", "#oyyyyyyyyyyyyo#", "#ooo########ooo#", "#oo#wwwwwwww#oo#", "################",
  ],
  star: [
    ".....#.....", "....#y#....", "...#yyy#...", "####yyy####", "#yyyyyyyyy#", ".#yyyyyyy#.",
    "..#yyyyy#..", ".#yyy#yyy#.", ".#yy#.#yy#.", "#y#.....#y#", "##.......##",
  ],
  mystery: [
    "############", "#bbbbbbbbbb#", "#bbbyyyybbb#", "#bbyybbyybb#", "#bbbbbbyybb#", "#bbbbbyybbb#",
    "#bbbbyybbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "############",
  ],
};
function drawSprite(canvas, rows) {
  const W = 30, H = 18;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const ox = ((W - rows[0].length) / 2) | 0, oy = ((H - rows.length) / 2) | 0;
  ctx.fillStyle = "rgba(22,18,16,.25)";
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") ctx.fillRect(ox + x + 1, oy + y + 1, 1, 1); }));
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === ".") return;
    ctx.fillStyle = PALETTE[c];
    ctx.fillRect(ox + x, oy + y, 1, 1);
  }));
}
$$("[data-px]").forEach((c) => drawSprite(c, SPRITES[c.dataset.px]));

/* ---------- Scroll reveal ---------- */
(function reveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = $$(":scope > .reveal:not(.in)", e.target.parentElement);
      const idx = Math.max(0, sibs.indexOf(e.target));
      e.target.style.transitionDelay = `${Math.min(idx, 6) * 70}ms`;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
})();

/* ---------- Wallet: slot-machine roll that lands on 0 ---------- */
(function wallet() {
  const el = $("#walletNum");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    let n = 0;
    const id = setInterval(() => {
      if (++n > 14) { el.textContent = "0"; return clearInterval(id); }
      el.textContent = String(((Math.random() * 900) | 0) + 100);
    }, 70);
  }, { threshold: 0.4 });
  io.observe(el);
})();

/* ---------- Visit counter (your own visits, kept in your browser) ---------- */
(function visits() {
  const n = (parseInt(store.get("rv-visits", "0"), 10) || 0) + 1;
  store.set("rv-visits", String(n));
  const el = $("#visits");
  el.setAttribute("aria-label", `You have visited ${n} time${n === 1 ? "" : "s"}`);
  el.innerHTML = String(Math.min(n, 9999)).padStart(4, "0").split("").map((d) => `<i>${d}</i>`).join("");
})();

/* =========================================================
   RETRO-DOS terminal
   ========================================================= */
(function terminal() {
  const dlg = $("#term");
  const out = $("#termOut");
  const form = $("#termForm");
  const input = $("#termIn");
  const scr = $("#termScreen");
  const history = [];
  let hIdx = 0;
  let opened = false;

  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const print = (html = "") => { out.insertAdjacentHTML("beforeend", html + "\n"); scr.scrollTop = scr.scrollHeight; };
  const jump = (id) => { dlg.close(); setTimeout(() => $(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }), 60); };

  const commands = {
    help: () => print(
`<span class="y">Commands</span>
  ABOUT      what is Retroverse?
  HOW        how it works
  IDEA       give me something to build
  ERA 1984   change the computer's year (1977/1984/1992/1999)
  SHOP       what's on the shelves
  FAQ        quick answers
  RSVP       sign me up
  DIR        list files
  TYPE FILE  read a file
  CLS        clear the screen
  EXIT       close the terminal`),
    about: () => print("Retroverse is a Hack Club YSWS. Build a project with old soul,\nship it, and trade your hours for real retro gear."),
    how: () => print('<span class="y">1. BUILD</span>  make something retro, track it on Hackatime\n<span class="y">2. SHIP</span>   open source + a demo anyone can try\n<span class="y">3. SHOP</span>   approved hours turn into tapes'),
    idea: () => { const i = randomIdea(); print(`It's ${i.year}. Build: <span class="y">${esc(i.text)}</span>`); sfx("coin"); },
    ideas: () => commands.idea(),
    shop: () => print("SHOP.EXE is still stocking shelves.\nHandhelds, keyboards, film cameras, cassette players, stickers,\nand something weirder. Prices drop at launch."),
    faq: () => print("WHO   ages 13-18, anywhere\nCOST  free\nSKILL any, really\nWHEN  soon. type RSVP"),
    rsvp: () => { print(RSVP_URL ? "Opening RSVP..." : 'RSVP opens soon. <span class="p">Stay tuned!</span>'); rsvp(); },
    dir: () => print(
` Volume in drive C is RETROVERSE
 Directory of C:\\

README   TXT       1,987  11-28-87
IDEAS    BAS       4,096  11-28-87
SHIP     EXE      65,536  11-28-87
SHOP     EXE         ???  11-28-87
        4 file(s)   640K free`),
    ls: () => commands.dir(),
    type: (arg) => {
      const f = (arg || "").toLowerCase();
      if (f === "readme.txt" || f === "readme") commands.about();
      else if (f === "ideas.bas" || f === "ideas") { print('10 PRINT "BUILD SOMETHING RETRO"\n20 GOTO 10'); }
      else if (f.endsWith(".exe")) print("That's a program. Try running it: " + esc(f.replace(".exe", "").toUpperCase()));
      else { print("File not found"); sfx("error"); }
    },
    cat: (a) => commands.type(a),
    ship: () => print("Nothing to ship yet. Build something first ;)"),
    era: (arg) => {
      const y = String(parseInt(arg, 10));
      if (screen.setEra(y)) print(`Screen set to ${y}.`);
      else print("Usage: ERA 1977 | 1984 | 1992 | 1999");
    },
    date: () => print(`Current date is ${new Date().toDateString()}\n(we're pretending it's 1987)`),
    ver: () => print("RETRO-DOS Version 5.0 (Hack Club edition)"),
    whoami: () => print("a future shipper"),
    hello: () => print("HELLO. SHALL WE BUILD A GAME?"),
    hi: () => commands.hello(),
    sudo: () => { print("Nice try. This is DOS, there is no sudo."); sfx("error"); },
    beep: () => { sfx("win"); print("*beep*"); },
    hackclub: () => print("hackclub.com: the world's largest community of teenage makers."),
    cls: () => { out.innerHTML = ""; },
    clear: () => commands.cls(),
    exit: () => dlg.close(),
    quit: () => dlg.close(),
    goto: (arg) => { const ids = { about: "#about", how: "#how", ideas: "#ideas", shop: "#shop", faq: "#faq" }; if (ids[arg]) jump(ids[arg]); else print("Usage: GOTO ABOUT | HOW | IDEAS | SHOP | FAQ"); },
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
    if (!dlg.showModal) { toast("Your browser is too new for this old terminal"); return; }
    dlg.showModal();
    sfx("on");
    if (!opened) {
      opened = true;
      print('<span class="y">RETRO-DOS 5.0</span>  (C) Hack Club\nType <span class="y">HELP</span> for a list of commands.\n');
    }
    setTimeout(() => input.focus(), 30);
  }

  $$("[data-open-terminal]").forEach((b) => b.addEventListener("click", open));
  $("#termClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => sfx("close"));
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

/* ---------- Konami code ---------- */
(function konami() {
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) {
      pos = 0;
      const root = document.documentElement;
      root.classList.remove("party"); void root.offsetWidth; root.classList.add("party");
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast("★ CHEAT ENABLED: +30 LIVES ★");
      sfx("cheat");
      setTimeout(() => root.classList.remove("party"), 4000);
    }
  });
})();
