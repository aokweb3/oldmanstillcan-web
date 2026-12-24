(function () {
  "use strict";

  // Scroll reveal
  var items = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { seen.observe(el); });
  }

  // Draw an Ace: each Ace once per shuffle, then reshuffle (never the same Ace twice in a row)
  var drawBtn = document.getElementById("draw");
  if (drawBtn) {
    var aces = [
      { id: "club", name: "Movement", action: "Take the walk you keep putting off." },
      { id: "diamond", name: "Discipline", action: "Make time for the thing you said you’d do." },
      { id: "spade", name: "Resilience", action: "Pick one thing you dropped after a setback. Do the smallest part of it today." },
      { id: "heart", name: "Transformation", action: "Pass on something you had to learn the hard way." }
    ];
    var fan = document.getElementById("fan");
    var result = document.getElementById("draw-result");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var names = { club: "Movement", diamond: "Discipline", spade: "Resilience", heart: "Transformation" };
    Array.prototype.forEach.call(fan.querySelectorAll(".fcard"), function (c) {
      c.querySelector("[data-name]").textContent = names[c.dataset.ace];
    });
    var bag = [], prev = null;

    function draw(pick) {
      var next;
      if (pick) {
        next = pick;
        var at = bag.indexOf(next);
        if (at >= 0) bag.splice(at, 1);
      } else {
        var fresh = bag.length === 0;
        if (fresh) bag = aces.slice();
        var pool = fresh && prev ? bag.filter(function (a) { return a !== prev; }) : bag;
        next = pool[Math.floor(Math.random() * pool.length)];
        bag.splice(bag.indexOf(next), 1);
      }
      prev = next;

      Array.prototype.forEach.call(fan.querySelectorAll(".fcard"), function (c) {
        var on = c.dataset.ace === next.id;
        if (!on && c.classList.contains("is-drawn")) c.classList.add("is-seen");
        c.classList.toggle("is-drawn", on);
        c.classList.remove("is-flipping");
        if (on && !reduce.matches) { void c.offsetWidth; c.classList.add("is-flipping"); }
      });
      fan.classList.add("has-drawn");

      var strong = document.createElement("strong");
      strong.appendChild(document.createTextNode(next.name));
      var suit = document.createElement("span");
      suit.className = "draw-suit";
      suit.setAttribute("aria-hidden", "true");
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "suit");
      svg.setAttribute("viewBox", "0 0 100 100");
      var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#" + next.id);
      svg.appendChild(use);
      suit.appendChild(svg);
      strong.appendChild(suit);
      result.className = "draw-result is-" + next.id;
      result.replaceChildren(strong, document.createTextNode(next.action));
    }

    drawBtn.addEventListener("click", function () { draw(null); });

    // Click any Ace in the deck to draw that Ace directly (pointer only; the deck is decorative for assistive tech)
    fan.addEventListener("click", function (e) {
      var card = e.target.closest(".fcard");
      if (!card) return;
      var pick = aces.filter(function (a) { return a.id === card.dataset.ace; })[0];
      if (pick) draw(pick);
    });
  }

  // Systems Over Goals: miss a day, see the return
  var box = document.getElementById("days");
  if (!box) return;
  var note = document.getElementById("days-note");
  var missed = [];
  for (var i = 0; i < 14; i++) missed.push(i === 5);

  function draw() {
    var longest = 0, run = 0, total = 0;
    Array.prototype.forEach.call(box.children, function (b, n) {
      var back = !missed[n] && n > 0 && missed[n - 1];
      run = missed[n] ? run + 1 : 0;
      longest = Math.max(longest, run);
      if (missed[n]) total++;
      b.setAttribute("aria-pressed", String(missed[n]));
      b.className = back ? "back" : "";
      b.textContent = missed[n] ? "×" : "";
    });
    if (!total) note.textContent = "No misses. When one comes, come back.";
    else if (missed[13]) note.textContent = "Missed the last one. Tomorrow is the return.";
    else if (longest === 1) note.textContent = total === 1
      ? "One missed. Back the next day. The system held."
      : total + " missed. Back the next day every time. The system held.";
    else note.textContent = "Longest gap: " + longest + " days. You STILL came back.";
  }
  missed.forEach(function (_, n) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Day " + (n + 1) + " missed");
    b.addEventListener("click", function () { missed[n] = !missed[n]; draw(); });
    box.appendChild(b);
  });
  draw();
})();
