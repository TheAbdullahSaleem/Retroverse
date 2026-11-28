/* =========================================================
   RETROVERSE
   ========================================================= */

// >>> Paste your RSVP link here. Every [data-rsvp] button uses it. <<<
const RSVP_URL = "";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Toast ---------- */
const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- Chip sounds (square waves, only ever after a click) ---------- */
const sndBtn = $("#sndToggle");
let soundOn = localStorage.getItem("rv-snd") !== "0";
let actx;
sndBtn.setAttribute("aria-pressed", String(soundOn));
sndBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  sndBtn.setAttribute("aria-pressed", String(soundOn));
  localStorage.setItem("rv-snd", soundOn ? "1" : "0");
  if (soundOn) sfx("on");
});
function tone(freq, start, dur, type = "square", vol = 0.06) {
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, actx.currentTime + start);
  g.gain.setValueAtTime(vol, actx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + start + dur);
  o.connect(g).connect(actx.destination);
  o.start(actx.currentTime + start);
  o.stop(actx.currentTime + start + dur + 0.02);
}
function sfx(kind) {
  if (!soundOn) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
  } catch { return; }
  switch (kind) {
    case "click": tone(880, 0, 0.05); break;
    case "tick": tone(220 + Math.random() * 440, 0, 0.03, "square", 0.03); break;
    case "coin": tone(660, 0, 0.07); tone(1320, 0.07, 0.25); break;
    case "open": tone(520, 0, 0.05); tone(780, 0.05, 0.08); break;
    case "close": tone(780, 0, 0.05); tone(520, 0.05, 0.08); break;
    case "insert": tone(140, 0, 0.12, "triangle", 0.12); tone(90, 0.1, 0.18, "triangle", 0.12); tone(1046, 0.32, 0.12); break;
    case "pick": tone(330, 0, 0.04, "square", 0.04); break;
    case "drop": tone(196, 0, 0.08, "triangle", 0.1); break;
    case "on": tone(523, 0, 0.06); tone(659, 0.06, 0.06); tone(784, 0.12, 0.12); break;
    case "cheat": [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.1)); break;
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".btn:not(#ideaBtn), .menubar__nav a")) sfx("click");
});
$$(".faq details").forEach((d) => d.addEventListener("toggle", () => sfx(d.open ? "open" : "close")));

/* ---------- RSVP buttons ---------- */
$$("[data-rsvp]").forEach((a) => {
  if (RSVP_URL) {
    a.href = RSVP_URL;
    a.target = "_blank";
    a.rel = "noopener";
  } else {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      toast("▶ RSVP opens soon. Stay tuned!");
    });
  }
});

/* ---------- Boot screen (once per session) ---------- */
(function boot() {
  const el = $("#boot");
  if (reduceMotion || sessionStorage.getItem("rv-booted")) return;
  sessionStorage.setItem("rv-booted", "1");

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
  lines.forEach((_, n) => {
    timers.push(setTimeout(() => {
      out.innerHTML = lines.slice(0, n + 1).join("\n") + '<span class="cur">_</span>';
    }, 250 + n * 170));
  });
  timers.push(setTimeout(end, 250 + lines.length * 170 + 600));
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

/* ---------- CRT toggle ---------- */
(function crt() {
  const btn = $("#crtToggle");
  const set = (on) => {
    document.documentElement.classList.toggle("crt", on);
    btn.setAttribute("aria-pressed", String(on));
    localStorage.setItem("rv-crt", on ? "1" : "0");
  };
  set(localStorage.getItem("rv-crt") === "1");
  btn.addEventListener("click", () => set(btn.getAttribute("aria-pressed") !== "true"));
})();

/* ---------- Typing on the computer screen ---------- */
(function screen() {
  const l1 = $("#screenLine1");
  const l2 = $("#screenLine2");
  const cursor = $("#cursor");
  const lines = [
    ["ship_it.exe", "LOADING... OK"],
    ["build --era=1987", "4 COLOURS. NO REGRETS."],
    ["insert disk 2", "READING TAPE..."],
    ["rsvp", "SEE YOU IN THE 80s"],
  ];
  const charW = 8.1; // VT323 @19px, close enough for the cursor
  let i = 0;

  const place = (text, y) => {
    cursor.setAttribute("x", 114 + text.length * charW + 2);
    cursor.setAttribute("y", y);
  };

  async function run() {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (;;) {
      const [cmd, out] = lines[i++ % lines.length];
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
  }
  run();
})();

/* ---------- Pixel-art shop icons ---------- */
const PALETTE = {
  "#": "#161210", w: "#fbf4e2", o: "#f5a50b", y: "#ffe14d",
  p: "#ec3b78", b: "#3b2f9a", l: "#f7a3c3",
};
const SPRITES = {
  handheld: [
    ".##########.",
    "#wwwwwwwwww#",
    "#w########w#",
    "#w#bbbbbb#w#",
    "#w#bybbbb#w#",
    "#w#bbbbbb#w#",
    "#w########w#",
    "#wwwwwwwwww#",
    "#ww#wwwwwpw#",
    "#w###wwwwww#",
    "#ww#wwwpwww#",
    "#wwwwwwwwww#",
    "#wwwwoowwww#",
    ".##########.",
  ],
  keyboard: [
    "################",
    "#w#w#w#w#w#w#oo#",
    "#w#w#w#w#w#w#oo#",
    "################",
    "#ww#w#w#w#w#w#o#",
    "#ww#w#w#w#w#w#o#",
    "################",
    "#www#w#w#w#w#ww#",
    "#www#w#w#w#w#ww#",
    "################",
    "#ww#pppppppp#ww#",
    "#ww#pppppppp#ww#",
    "################",
  ],
  camera: [
    "...#####........",
    "...#ooo#........",
    "################",
    "#wwwwwwwwwwwwpp#",
    "#wwwww####wwwww#",
    "#wwww#bbbb#wwww#",
    "#www#bbyybb#www#",
    "#www#bbyybb#www#",
    "#www#bbbbbb#www#",
    "#wwww#bbbb#wwww#",
    "#wwwww####wwwww#",
    "################",
  ],
  cassette: [
    "################",
    "#oooooooooooooo#",
    "#oyyyyyyyyyyyyo#",
    "#oy##wwwwww##yo#",
    "#oy#b#wwww#b#yo#",
    "#oy##wwwwww##yo#",
    "#oyyyyyyyyyyyyo#",
    "#ooo########ooo#",
    "#oo#wwwwwwww#oo#",
    "################",
  ],
  star: [
    ".....#.....",
    "....#y#....",
    "...#yyy#...",
    "####yyy####",
    "#yyyyyyyyy#",
    ".#yyyyyyy#.",
    "..#yyyyy#..",
    ".#yyy#yyy#.",
    ".#yy#.#yy#.",
    "#y#.....#y#",
    "##.......##",
  ],
  mystery: [
    "############",
    "#bbbbbbbbbb#",
    "#bbbyyyybbb#",
    "#bbyybbyybb#",
    "#bbbbbbyybb#",
    "#bbbbbyybbb#",
    "#bbbbyybbbb#",
    "#bbbbyybbbb#",
    "#bbbbbbbbbb#",
    "#bbbbyybbbb#",
    "#bbbbbbbbbb#",
    "############",
  ],
};

function drawSprite(canvas, rows) {
  const W = 30, H = 18; // logical pixel grid of the canvas
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const sw = rows[0].length, sh = rows.length;
  const ox = Math.floor((W - sw) / 2), oy = Math.floor((H - sh) / 2);
  // drop shadow
  ctx.fillStyle = "rgba(22,18,16,.25)";
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ".") ctx.fillRect(ox + x + 1, oy + y + 1, 1, 1); }));
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === ".") return;
    ctx.fillStyle = PALETTE[c];
    ctx.fillRect(ox + x, oy + y, 1, 1);
  }));
}
$$("[data-px]").forEach((c) => drawSprite(c, SPRITES[c.dataset.px]));

/* ---------- Idea machine: a modern app, reborn on old hardware ---------- */
(function ideas() {
  const out = $("#ideaOut");
  const year = $("#ideaYear");
  const btn = $("#ideaBtn");
  const apps = [
    "a weather app", "a to-do list", "a group chat", "a music player", "a photo gallery",
    "a calculator", "a calendar", "a notes app", "a step counter", "a news feed",
    "a recipe book", "a habit tracker", "a password manager", "a dating sim", "a map of your town",
    "a portfolio site", "a flashcard app", "a drawing app",
  ];
  const platforms = [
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
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let busy = false;
  btn.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    sfx("coin");
    out.classList.add("rolling");
    let n = 0;
    const spins = reduceMotion ? 0 : 12;
    const id = setInterval(() => {
      const [y, p] = pick(platforms);
      year.textContent = `It's ${y}. Build:`;
      out.textContent = `${pick(apps)} ${p}.`;
      if (n++ >= spins) {
        clearInterval(id);
        out.classList.remove("rolling");
        busy = false;
      } else sfx("tick");
    }, 70);
  });
})();

/* ---------- Cartridges: blow on them first ---------- */
(function carts() {
  const lines = ["*fwoo*", "*blows dust off*", "*fffff*", "*click*"];
  $$(".cart").forEach((c) => c.addEventListener("click", () => {
    c.classList.remove("blown");
    void c.offsetWidth;
    c.classList.add("blown");
    sfx("insert");
    const p = document.createElement("span");
    p.className = "puff";
    p.textContent = lines[Math.floor(Math.random() * lines.length)];
    c.appendChild(p);
    setTimeout(() => p.remove(), 900);
    setTimeout(() => toast(`▶ LOADED: ${c.dataset.name.toUpperCase()}`), 450);
  }));
})();

/* ---------- Draggable stickers ---------- */
(function stickers() {
  $$(".sticker").forEach((el) => {
    let sx, sy, ox = 0, oy = 0;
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

/* ---------- Title letters hop in a wave on load ---------- */
(function title() {
  if (reduceMotion) return;
  const letters = $$(".title span");
  const wave = () => letters.forEach((l, i) => setTimeout(() => {
    l.classList.remove("hop"); void l.offsetWidth; l.classList.add("hop");
  }, i * 60));
  setTimeout(wave, sessionStorage.getItem("rv-waved") ? 300 : 2600);
  sessionStorage.setItem("rv-waved", "1");
  setInterval(wave, 9000);
})();

/* ---------- Sparkle cursor trail over the hero (very 1998) ---------- */
(function sparkles() {
  if (reduceMotion || !matchMedia("(pointer: fine)").matches) return;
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
    s.style.setProperty("--sc", colors[Math.floor(Math.random() * colors.length)]);
    s.style.setProperty("--dx", (Math.random() * 30 - 15).toFixed(0) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  });
})();

/* ---------- Visit counter (your own visits, stored on your machine) ---------- */
(function visits() {
  const n = (parseInt(localStorage.getItem("rv-visits") || "0", 10) || 0) + 1;
  localStorage.setItem("rv-visits", String(n));
  $("#visits").innerHTML = String(Math.min(n, 9999)).padStart(4, "0").split("").map((d) => `<i>${d}</i>`).join("");
})();

/* ---------- Scroll reveal ---------- */
(function reveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      // stagger siblings that enter together
      const sibs = $$(".reveal:not(.in)", e.target.parentElement);
      const idx = Math.max(0, sibs.indexOf(e.target));
      e.target.style.transitionDelay = `${Math.min(idx, 6) * 70}ms`;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
})();

/* ---------- Wallet: count up for fun when the shop scrolls in ---------- */
(function wallet() {
  const el = $("#walletNum");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    // slot-machine roll that lands on 0: you haven't shipped yet!
    let n = 0;
    const id = setInterval(() => {
      if (++n > 14) { el.textContent = "0"; return clearInterval(id); }
      el.textContent = String(Math.floor(Math.random() * 900) + 100);
    }, 70);
  }, { threshold: 0.4 });
  io.observe(el);
})();

/* ---------- Konami code ---------- */
(function konami() {
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) {
      pos = 0;
      const root = document.documentElement;
      root.classList.remove("party");
      void root.offsetWidth;
      root.classList.add("party");
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast("★ CHEAT ENABLED: +30 LIVES ★");
      sfx("cheat");
      setTimeout(() => root.classList.remove("party"), 4000);
    }
  });
})();
