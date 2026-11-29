// RETROVERSE
// plain old JavaScript, like it's 1998 (but it still works on phones)

// paste the RSVP link here. all the RSVP / guestbook buttons use it.
var RSVP_URL = "";

function $(s) { return document.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
function load(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function safely(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }

var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

// the scrolling text stops if you've asked your computer for less motion
safely(function () {
  if (reduceMotion) $$("marquee").forEach(function (m) { if (m.stop) m.stop(); });
});

// RSVP buttons
safely(function () {
  $$("[data-rsvp]").forEach(function (a) {
    if (RSVP_URL) {
      a.href = RSVP_URL;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        alert("The guestbook isn't open yet! Check back soon :)");
      });
    }
  });
});

// "before you ship" checklist, remembers what you ticked
safely(function () {
  var boxes = $$(".checklist input");
  var count = $("#checkCount");
  var saved = String(load("rv-check", "")).split("");
  boxes.forEach(function (b, i) { b.checked = saved[i] === "1"; });
  function update() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    count.textContent = n;
    save("rv-check", boxes.map(function (b) { return b.checked ? "1" : "0"; }).join(""));
  }
  boxes.forEach(function (b) { b.addEventListener("change", update); });
  update();
});

// random idea button
safely(function () {
  var apps = [
    "a weather app", "a to-do list", "a group chat", "a music player", "a photo gallery",
    "a calculator", "a calendar", "a notes app", "a news feed", "a recipe book",
    "a habit tracker", "a map of your town", "a portfolio site", "a flashcard app", "a drawing app"
  ];
  var places = [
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
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var out = $("#ideaOut");
  var year = $("#ideaYear");
  var screen = $(".idea-machine__screen");
  var busy = false;
  $("#ideaBtn").addEventListener("click", function () {
    if (busy) return;
    busy = true;
    screen.className = "idea-machine__screen rolling";
    var n = 0;
    var id = setInterval(function () {
      var p = pick(places);
      year.textContent = "It's " + p[0] + ".";
      out.textContent = pick(apps) + " " + p[1];
      if (n++ >= (reduceMotion ? 0 : 8)) {
        clearInterval(id);
        screen.className = "idea-machine__screen";
        busy = false;
      }
    }, 70);
  });
});

// visit counter (only counts YOUR visits, saved in your browser)
safely(function () {
  var n = (parseInt(load("rv-visits", "0"), 10) || 0) + 1;
  save("rv-visits", String(n));
  var s = String(Math.min(n, 999999));
  while (s.length < 4) s = "0" + s;
  $("#visits").textContent = s;
});

// "last updated" date, the classic way
safely(function () {
  var d = new Date(document.lastModified);
  if (!isNaN(d)) $("#updated").textContent = (d.getMonth() + 1) + "/" + d.getDate() + "/" + d.getFullYear();
});

// little pixel pictures for the shop table
safely(function () {
  var COLORS = { "#": "#000000", w: "#ffffff", g: "#c0c0c0", r: "#ff0000", b: "#0000aa", y: "#ffcc00", c: "#00aaaa" };
  var SPRITES = {
    handheld: [".##########.", "#gggggggggg#", "#g########g#", "#g#cccccc#g#", "#g#cwcccc#g#", "#g#cccccc#g#", "#g########g#", "#gggggggggg#", "#gg#gggggrg#", "#g###gggggg#", "#gg#gggrggg#", "#gggggggggg#", "#gggg##gggg#", ".##########."],
    keyboard: ["################", "#w#w#w#w#w#w#gg#", "#w#w#w#w#w#w#gg#", "################", "#ww#w#w#w#w#w#g#", "#ww#w#w#w#w#w#g#", "################", "#www#w#w#w#w#ww#", "#www#w#w#w#w#ww#", "################", "#gg#wwwwwwww#rr#", "#gg#wwwwwwww#rr#", "################"],
    camera: ["...#####........", "...#ggg#........", "################", "#ggggggggggggww#", "#ggggg####ggggg#", "#gggg#bbbb#gggg#", "#ggg#bbwwbb#ggg#", "#ggg#bbwwbb#ggg#", "#ggg#bbbbbb#ggg#", "#gggg#bbbb#gggg#", "#ggggg####ggggg#", "################"],
    cassette: ["################", "#yyyyyyyyyyyyyy#", "#ywwwwwwwwwwwwy#", "#yw##wwwwww##wy#", "#yw#b#wwww#b#wy#", "#yw##wwwwww##wy#", "#ywwwwrrrrwwwwy#", "#yyy########yyy#", "#yy#gggggggg#yy#", "################"],
    star: [".....#.....", "....#y#....", "...#yyy#...", "####yyy####", "#yyyyyyyyy#", ".#yyyyyyy#.", "..#yyyyy#..", ".#yyy#yyy#.", ".#yy#.#yy#.", "#y#.....#y#", "##.......##"],
    mystery: ["############", "#bbbbbbbbbb#", "#bbbyyyybbb#", "#bbyybbyybb#", "#bbbbbbyybb#", "#bbbbbyybbb#", "#bbbbyybbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "#bbbbyybbbb#", "#bbbbbbbbbb#", "############"]
  };
  $$("[data-px]").forEach(function (cv) {
    var rows = SPRITES[cv.getAttribute("data-px")];
    if (!rows || !cv.getContext) return;
    cv.width = 20;
    cv.height = 16;
    var ctx = cv.getContext("2d");
    var ox = Math.floor((20 - rows[0].length) / 2);
    var oy = Math.floor((16 - rows.length) / 2);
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
