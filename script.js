// Retroverse

// The two links. Change them here and every button follows.
// (index.html has the same ones, for anyone browsing without JavaScript.)
var RSVP_URL = "https://rsvp.soon.it/retroverse/";
var SLACK_URL = "https://hackclub.enterprise.slack.com/archives/C0CMKPA6G2D";

document.documentElement.classList.add("js");

document.querySelectorAll("[data-rsvp]").forEach(function (link) { link.href = RSVP_URL; });
document.querySelectorAll("[data-slack]").forEach(function (link) { link.href = SLACK_URL; });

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

// the computer watches your mouse
(function () {
  var mascot = document.querySelector(".mascot");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!mascot || still || !window.matchMedia("(pointer: fine)").matches) return;

  var eyes = mascot.querySelector(".eyes");
  window.addEventListener("pointermove", function (event) {
    var box = eyes.getBoundingClientRect();
    var dx = event.clientX - (box.left + box.width / 2);
    var dy = event.clientY - (box.top + box.height / 2);
    var far = Math.hypot(dx, dy) || 1;
    var reach = Math.min(far / 60, 6);
    eyes.querySelectorAll(".eye").forEach(function (eye) {
      eye.style.transform = "translate(" + (dx / far) * reach + "px, " + (dy / far) * reach + "px)";
    });
  });
})();
