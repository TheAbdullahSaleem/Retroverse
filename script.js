// Retroverse
// Written in plain, older-style JS on purpose so it runs on old phones too.
// Each feature is wrapped in safely() so one broken bit can't take the page down.

// Paste the RSVP link here. Every button with data-rsvp uses it.
var RSVP_URL = "";

function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function safely(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var touch = window.matchMedia && matchMedia("(pointer: coarse)").matches;

// ---------- toast ----------
var toastTimer;
function toast(msg) {
  var el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2400);
}

// ---------- sound (off until you turn it on) ----------
var soundOn = load("rv-snd", "0") === "1";
var actx = null;
function tone(freq, start, dur, type, vol) {
  var t = actx.currentTime + start;
  var o = actx.createOscillator();
  var g = actx.createGain();
  o.type = type || "square";
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol || 0.04, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(actx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function sfx(kind) {
  if (!soundOn) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    if (kind === "click") tone(900, 0, 0.04);
    if (kind === "key") tone(1300 + Math.random() * 300, 0, 0.015, "square", 0.015);
    if (kind === "tick") tone(300 + Math.random() * 400, 0, 0.03, "square", 0.025);
    if (kind === "error") tone(110, 0, 0.18);
    if (kind === "on") { tone(523, 0, 0.06); tone(784, 0.07, 0.1); }
    if (kind === "done") { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.09, 0.14); }); }
  } catch (e) {}
}

safely(function () {
  var toggles = $$("[data-toggle='snd']");
  function paint() {
    toggles.forEach(function (b) {
      b.setAttribute("aria-pressed", soundOn ? "true" : "false");
      var s = $(".toggle__state", b);
      if (s) s.textContent = soundOn ? "on" : "off";
    });
  }
  toggles.forEach(function (b) {
    b.addEventListener("click", function () {
      soundOn = !soundOn;
      save("rv-snd", soundOn ? "1" : "0");
      paint();
      sfx("on");
    });
  });
  paint();
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".key, .faq summary, .screens button")) sfx("click");
  });
});

// ---------- mobile menu ----------
safely(function () {
  var btn = $("#menuBtn");
  var panel = $("#menuPanel");
  function set(open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Close" : "Menu";
    panel.hidden = !open;
  }
  btn.addEventListener("click", function () { set(panel.hidden); });
  panel.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !e.target.closest(".topbar")) set(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); }
  });
});

// ---------- RSVP ----------
function rsvp() {
  if (RSVP_URL) window.open(RSVP_URL, "_blank", "noopener");
  else toast("RSVP isn't open yet. Check back soon!");
}
safely(function () {
  $$("[data-rsvp]").forEach(function (a) {
    if (RSVP_URL) {
      a.href = RSVP_URL;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); rsvp(); });
    }
  });
});

// ---------- the computer on the cover ----------
var screenCtl = { set: function () { return false; } };
safely(function () {
  var art = $(".cover__art");
  var l1 = $("#screenLine1");
  var l2 = $("#screenLine2");
  var cursor = $("#cursor");
  var lines = [["help", "TYPE HELP IN HERE"], ["build --era=1987", "OK"], ["rsvp", "SEE YOU SOON"]];
  var i = 0;

  if (touch) {
    var note = $(".pen--computer");
    if (note) note.innerHTML = "this one works,<br>tap it &amp; type \"help\"";
  } else {
    var n2 = $(".pen--computer");
    if (n2) n2.innerHTML = "this one works,<br>click it &amp; type \"help\"";
  }

  function place(text, y) {
    cursor.setAttribute("x", 112 + text.length * 8.1 + 2);
    cursor.setAttribute("y", y);
  }
  function typeLine() {
    var pair = lines[i % lines.length];
    var cmd = pair[0];
    var n = 0;
    l2.textContent = "";
    (function step() {
      l1.textContent = "> " + cmd.slice(0, n);
      place(l1.textContent, 129);
      if (n < cmd.length) { n++; setTimeout(step, reduceMotion ? 0 : 80 + Math.random() * 70); }
      else {
        setTimeout(function () {
          l2.textContent = pair[1];
          place(pair[1], 151);
          i++;
          setTimeout(typeLine, 2600);
        }, 400);
      }
    })();
  }
  typeLine();

  function setScreen(name) {
    if (["green", "amber", "white"].indexOf(name) < 0) return false;
    art.setAttribute("data-screen", name);
    $$(".screens button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-screen") === name ? "true" : "false");
    });
    save("rv-screen", name);
    return true;
  }
  $$(".screens button").forEach(function (b) {
    b.addEventListener("click", function () { setScreen(b.getAttribute("data-screen")); });
  });
  setScreen(load("rv-screen", "green"));
  screenCtl.set = setScreen;
});

// ---------- before-you-ship checklist (remembers your ticks) ----------
safely(function () {
  var inputs = $$(".checks input");
  var count = $("#checkCount");
  var saved = String(load("rv-check", "")).split("");
  inputs.forEach(function (inp, n) { inp.checked = saved[n] === "1"; });
  function update(byUser) {
    var n = inputs.filter(function (x) { return x.checked; }).length;
    count.textContent = n;
    save("rv-check", inputs.map(function (x) { return x.checked ? "1" : "0"; }).join(""));
    if (byUser && n === inputs.length) { sfx("done"); toast("All five. You're ready to ship!"); }
  }
  inputs.forEach(function (inp) {
    inp.addEventListener("change", function () { sfx("tick"); update(true); });
  });
  update(false);
});

// ---------- idea randomizer ----------
var ideaApps = [
  "a weather app", "a to-do list", "a group chat", "a music player", "a photo gallery",
  "a calculator", "a calendar", "a notes app", "a news feed", "a recipe book",
  "a habit tracker", "a map of your town", "a portfolio site", "a flashcard app", "a drawing app"
];
var ideaPlatforms = [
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
  [1999, "in see-through Y2K plastic"]
];
function randomIdea() {
  var p = pick(ideaPlatforms);
  return { year: p[0], text: pick(ideaApps) + " " + p[1] };
}
safely(function () {
  var out = $("#ideaOut");
  var head = $("#ideaYear");
  var busy = false;
  $("#ideaBtn").addEventListener("click", function () {
    if (busy) return;
    busy = true;
    out.classList.add("rolling");
    var n = 0;
    var id = setInterval(function () {
      var idea = randomIdea();
      head.textContent = "RUN IDEAS.BAS · " + idea.year;
      out.textContent = idea.text;
      sfx("tick");
      if (n++ >= (reduceMotion ? 0 : 8)) { clearInterval(id); out.classList.remove("rolling"); busy = false; }
    }, 60);
  });
});

// ---------- pixel icons in the catalog ----------
safely(function () {
  var COLORS = { "#": "#1d1b18", w: "#fbf8f0", g: "#ddd5c0", d: "#b9af96", r: "#d2422d", s: "#3c4655", y: "#e9c46a" };
  var SPRITES = {
    handheld: [".##########.", "#gggggggggg#", "#g########g#", "#g#ssssss#g#", "#g#swssss#g#", "#g#ssssss#g#", "#g########g#", "#gggggggggg#", "#gg#gggggrg#", "#g###gggggg#", "#gg#gggrggg#", "#gggggggggg#", "#gggg##gggg#", ".##########."],
    keyboard: ["################", "#w#w#w#w#w#w#dd#", "#w#w#w#w#w#w#dd#", "################", "#ww#w#w#w#w#w#d#", "#ww#w#w#w#w#w#d#", "################", "#www#w#w#w#w#ww#", "#www#w#w#w#w#ww#", "################", "#dd#wwwwwwww#rr#", "#dd#wwwwwwww#rr#", "################"],
    camera: ["...#####........", "...#ddd#........", "################", "#ssssssssssssww#", "#sssss####sssss#", "#ssss#wwww#ssss#", "#sss#ww##ww#sss#", "#sss#w#ss#w#sss#", "#sss#ww##ww#sss#", "#ssss#wwww#ssss#", "#sssss####sssss#", "################"],
    cassette: ["################", "#gggggggggggggg#", "#gwwwwwwwwwwwwg#", "#gw##wwwwww##wg#", "#gw#s#wwww#s#wg#", "#gw##wwwwww##wg#", "#gwwwwrrrrwwwwg#", "#ggg########ggg#", "#gg#dddddddd#gg#", "################"],
    star: [".....#.....", "....#y#....", "...#yyy#...", "####yyy####", "#yyyyyyyyy#", ".#yyyyyyy#.", "..#yyyyy#..", ".#yyy#yyy#.", ".#yy#.#yy#.", "#y#.....#y#", "##.......##"],
    mystery: ["############", "#rrrrrrrrrr#", "#rrrwwwwrrr#", "#rrwwrrwwrr#", "#rrrrrrwwrr#", "#rrrrrwwrrr#", "#rrrrwwrrrr#", "#rrrrwwrrrr#", "#rrrrrrrrrr#", "#rrrrwwrrrr#", "#rrrrrrrrrr#", "############"]
  };
  $$("[data-px]").forEach(function (canvas) {
    var rows = SPRITES[canvas.getAttribute("data-px")];
    if (!rows || !canvas.getContext) return;
    canvas.width = 30;
    canvas.height = 18;
    var ctx = canvas.getContext("2d");
    var ox = Math.floor((30 - rows[0].length) / 2);
    var oy = Math.floor((18 - rows.length) / 2);
    rows.forEach(function (r, y) {
      for (var x = 0; x < r.length; x++) {
        var c = r.charAt(x);
        if (c === ".") continue;
        ctx.fillStyle = COLORS[c];
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    });
  });
});

// ---------- the terminal ----------
safely(function () {
  var dlg = $("#term");
  var out = $("#termOut");
  var form = $("#termForm");
  var input = $("#termIn");
  var scr = $("#termScreen");
  var history = [];
  var hIdx = 0;
  var started = false;
  var hasDialog = typeof dlg.showModal === "function";

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function print(html) { out.insertAdjacentHTML("beforeend", (html || "") + "\n"); scr.scrollTop = scr.scrollHeight; }
  function close() { if (hasDialog) dlg.close(); else dlg.removeAttribute("open"); }
  function go(id) { close(); setTimeout(function () { var t = $(id); if (t) t.scrollIntoView(); }, 60); }

  var commands = {
    help: function () {
      print('<span class="hi">things you can type:</span>\n' +
        "  about   what is this\n" +
        "  how     how it works\n" +
        "  idea    give me an idea\n" +
        "  color   amber, green or white\n" +
        "  faq     quick answers\n" +
        "  rsvp    sign up\n" +
        "  dir     look around\n" +
        "  cls     clear the screen\n" +
        "  exit    close this");
    },
    about: function () { print("Retroverse is a Hack Club YSWS. Make something that feels old,\nship it, get real retro gear for your hours."); },
    how: function () { print("1. build it (with Hackatime running)\n2. ship it (GitHub + a demo link)\n3. get tapes, spend them in the shop"); },
    idea: function () { var i = randomIdea(); print("It's " + i.year + '. Make <span class="hi">' + esc(i.text) + "</span>."); },
    ideas: function () { commands.idea(); },
    faq: function () { print("who:  13 to 18\ncost: free\nwhen: soon, type rsvp"); },
    rsvp: function () { print(RSVP_URL ? "opening..." : "RSVP isn't open yet. soon!"); rsvp(); },
    dir: function () { print(" Directory of C:\\\n\nREADME   TXT     1,987\nIDEAS    BAS     4,096\nSHIP     EXE    65,536\n        3 file(s)  640K free"); },
    ls: function () { commands.dir(); },
    type: function (f) {
      if (f.indexOf("readme") === 0) commands.about();
      else if (f.indexOf("ideas") === 0) print('10 PRINT "BUILD SOMETHING"\n20 GOTO 10');
      else { print("File not found"); sfx("error"); }
    },
    cat: function (f) { commands.type(f); },
    color: function (c) { if (screenCtl.set(c)) print("ok."); else print("try: color green, color amber or color white"); },
    colour: function (c) { commands.color(c); },
    shop: function () { go("#shop"); },
    ver: function () { print("RV-87 DOS 1.0"); },
    whoami: function () { print("you, probably"); },
    sudo: function () { print("this is DOS. there is no sudo."); sfx("error"); },
    cls: function () { out.innerHTML = ""; },
    clear: function () { out.innerHTML = ""; },
    exit: close
  };

  function run(line) {
    print('<span class="dim">C:\\&gt;</span>' + esc(line));
    var parts = line.trim().split(/\s+/);
    var cmd = (parts.shift() || "").toLowerCase();
    if (!cmd) return;
    if (commands.hasOwnProperty(cmd)) commands[cmd](parts.join(" ").toLowerCase());
    else { print("Bad command or file name"); sfx("error"); }
  }

  function open() {
    if (hasDialog) dlg.showModal(); else dlg.setAttribute("open", "");
    if (!started) {
      started = true;
      print('<span class="hi">RV-87 DOS 1.0</span>\nType <span class="hi">help</span> to see what you can do.\n');
    }
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }

  $$("[data-open-terminal]").forEach(function (b) { b.addEventListener("click", open); });
  $("#termClose").addEventListener("click", close);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  scr.addEventListener("click", function () { input.focus(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    if (v.trim()) { history.push(v); hIdx = history.length; }
    run(v);
  });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
    else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
    else if (e.key && e.key.length === 1) sfx("key");
  });
});
