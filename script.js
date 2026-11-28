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

/* ---------- Idea machine ---------- */
(function ideas() {
  const out = $("#ideaOut");
  const btn = $("#ideaBtn");
  const things = [
    "a pixel platformer", "a text adventure", "a GeoCities fan page", "a chiptune drum machine",
    "a fake desktop OS", "a one-key arcade game", "a pocket synth", "a terminal chat app",
    "a pixel-art editor", "a screensaver", "a BBS", "a virtual pet", "a hit counter for your friends",
    "a pinball table", "a typing tutor", "an 8-bit music video",
  ];
  const twists = [
    "that only uses 4 colours", "that fits in 64 KB", "that runs in a terminal",
    "with a working guestbook", "that sounds like a dial-up modem", "that looks like a 1995 CD-ROM",
    "in under 500 lines", "that saves to a fake floppy", "with a CRT boot sequence",
    "that only speaks in square waves", "for a computer that never existed", "with a pixel cat mascot",
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const idea = () => `${pick(things)} ${pick(twists)}.`;
  let busy = false;
  btn.addEventListener("click", () => {
    if (busy) return;
    busy = true;
    out.classList.add("rolling");
    let n = 0;
    const id = setInterval(() => {
      out.textContent = idea();
      if (++n > (reduceMotion ? 0 : 9)) {
        clearInterval(id);
        out.classList.remove("rolling");
        busy = false;
      }
    }, 60);
  });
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
      setTimeout(() => root.classList.remove("party"), 4000);
    }
  });
})();
