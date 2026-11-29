// Retroverse

// Paste the RSVP link here and every RSVP button will use it.
var RSVP_URL = "";

// RSVP buttons
Array.prototype.forEach.call(document.querySelectorAll("[data-rsvp]"), function (button) {
  if (RSVP_URL) {
    button.href = RSVP_URL;
    return;
  }
  button.addEventListener("click", function (event) {
    event.preventDefault();
    var status = button.closest(".hero__copy, .cta__inner").querySelector("[data-status]");
    status.textContent = "RSVPs aren't open yet. Check back soon.";
  });
});

// the name written on the tape is remembered
(function () {
  var input = document.getElementById("tapeName");
  try { input.value = localStorage.getItem("rv-name") || ""; } catch (e) {}
  input.addEventListener("input", function () {
    try { localStorage.setItem("rv-name", input.value); } catch (e) {}
  });
})();

// play button: a short loop written for this page, made with square and triangle waves
(function () {
  var button = document.getElementById("play");
  var label = button.querySelector(".play__text");
  var tape = document.getElementById("tape");
  var Audio = window.AudioContext || window.webkitAudioContext;
  var context = null;
  var output = null;
  var timer = null;
  var step = 0;

  // note numbers (MIDI). 0 is a rest.
  var lead = [69, 0, 72, 76, 74, 0, 72, 0, 67, 0, 71, 74, 72, 0, 0, 0,
              65, 0, 69, 72, 76, 0, 74, 72, 71, 0, 67, 0, 69, 0, 0, 0];
  var bass = [45, 43, 41, 40];

  function note(number, length, type, volume) {
    var osc = context.createOscillator();
    var gain = context.createGain();
    var now = context.currentTime;
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, (number - 69) / 12);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain);
    gain.connect(output);
    osc.start(now);
    osc.stop(now + length);
  }

  function tick() {
    var i = step % lead.length;
    if (lead[i]) note(lead[i], 0.28, "square", 0.045);
    if (i % 2 === 0) note(bass[Math.floor(i / 8)] + (i % 4 === 2 ? 12 : 0), 0.22, "triangle", 0.12);
    step++;
  }

  function setPlaying(on) {
    button.setAttribute("aria-pressed", on ? "true" : "false");
    label.textContent = on ? "Stop" : "Play the tape";
    tape.classList.toggle("playing", on);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    if (output) output.disconnect();
    setPlaying(false);
  }

  button.addEventListener("click", function () {
    if (timer) return stop();
    if (!Audio) return;
    context = context || new Audio();
    context.resume();
    output = context.createGain();
    output.connect(context.destination);
    step = 0;
    tick();
    timer = setInterval(tick, 170);
    setPlaying(true);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && timer) stop();
  });
})();

// "pick one for me" highlights an idea from the list
(function () {
  var rows = document.querySelectorAll(".ideas li");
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
