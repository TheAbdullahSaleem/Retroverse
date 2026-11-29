// Retroverse

// Paste the RSVP link here and every RSVP button will use it.
var RSVP_URL = "https://rsvp.soon.it/retroverse/";

// RSVP buttons
var statusTimer;

Array.prototype.forEach.call(document.querySelectorAll("[data-rsvp]"), function (button) {
  if (RSVP_URL) {
    button.href = RSVP_URL;
    return;
  }
  button.addEventListener("click", function (event) {
    event.preventDefault();
    var box = document.getElementById("status");
    box.textContent = "RSVPs aren't open yet. Check back soon.";
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { box.textContent = ""; }, 3000);
  });
});

// "pick one for me" highlights an idea from the list
(function () {
  var rows = document.querySelectorAll(".ideas__list li");
  var current = -1;
  document.getElementById("pick").addEventListener("click", function () {
    var next;
    do { next = Math.floor(Math.random() * rows.length); } while (next === current);
    if (current >= 0) rows[current].classList.remove("picked");
    current = next;
    rows[current].classList.add("picked");
    rows[current].scrollIntoView({ block: "nearest" });
  });
})();
