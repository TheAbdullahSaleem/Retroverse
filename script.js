// Retroverse

// The two links. Change them here and every button follows.
// (index.html has the same ones, for anyone browsing without JavaScript.)
var RSVP_URL = "https://rsvp.soon.it/retroverse/";
var SLACK_URL = "https://hackclub.enterprise.slack.com/archives/C0CMKPA6G2D";

document.documentElement.classList.add("js");

document.querySelectorAll("[data-rsvp]").forEach(function (link) { link.href = RSVP_URL; });
document.querySelectorAll("[data-slack]").forEach(function (link) { link.href = SLACK_URL; });

// light and dark. Follows the device until someone presses the switch, then remembers.
(function () {
  var button = document.getElementById("theme");
  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var chosen = false;
  try { chosen = !!localStorage.getItem("retroverse-theme"); } catch (e) {}

  function show(theme) {
    root.setAttribute("data-theme", theme);
    button.setAttribute("aria-pressed", theme === "dark");
    button.title = theme === "dark" ? "Switch to light" : "Switch to dark";
  }

  button.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    chosen = true;
    try { localStorage.setItem("retroverse-theme", next); } catch (e) {}
    show(next);
  });

  if (system.addEventListener) {
    system.addEventListener("change", function () {
      if (!chosen) show(system.matches ? "dark" : "light");
    });
  }

  show(root.getAttribute("data-theme") || "light");
})();

// menu bar clock
(function () {
  var clock = document.getElementById("clock");
  function tick() {
    clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  tick();
  setInterval(tick, 10000);
})();

// ideas window: open whichever icon was clicked
(function () {
  var icons = document.querySelectorAll("[data-idea]");

  function open(icon) {
    icons.forEach(function (other) {
      var chosen = other === icon;
      other.setAttribute("aria-pressed", chosen);
      document.getElementById(other.dataset.idea).classList.toggle("is-open", chosen);
    });
  }

  icons.forEach(function (icon) {
    icon.addEventListener("click", function () {
      open(icon);
      // on a narrow screen the note sits under the icons, so bring it into view
      var note = document.getElementById(icon.dataset.idea);
      if (note.getBoundingClientRect().bottom > window.innerHeight) {
        note.scrollIntoView({ block: "nearest" });
      }
    });
  });

  open(icons[0]);
})();

// the computer watches your mouse (or your finger) and blinks now and then.
// The eyes stay put; the pupils move.
(function () {
  var mascot = document.querySelector(".mascot");
  if (!mascot || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var eyes = mascot.querySelectorAll(".eye");
  var REACH = 2; // how far a pupil can travel, in the drawing's own pixels

  function look(event) {
    eyes.forEach(function (eye) {
      var box = eye.querySelector(".eye__white").getBoundingClientRect();
      var dx = event.clientX - (box.left + box.width / 2);
      var dy = event.clientY - (box.top + box.height / 2);
      var far = Math.hypot(dx, dy) || 1;
      var reach = REACH * Math.min(far / 50, 1);
      // whole pixels only, so the pupil stays on the grid
      var x = Math.round((dx / far) * reach);
      var y = Math.round((dy / far) * reach);
      eye.querySelector(".pupil").setAttribute("transform", "translate(" + x + " " + y + ")");
    });
  }
  window.addEventListener("pointermove", look);
  window.addEventListener("pointerdown", look);

  function blink() {
    mascot.classList.add("is-blinking");
    setTimeout(function () {
      mascot.classList.remove("is-blinking");
      setTimeout(blink, 2500 + Math.random() * 4000);
    }, 140);
  }
  setTimeout(blink, 2500);
})();
