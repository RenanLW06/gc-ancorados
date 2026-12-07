/* ==========================================================================
   effects.js — efeitos que respondem ao mouse
   Só rodam em computador (mouse) e para quem não pediu menos movimento.
   ========================================================================== */

window.GC = window.GC || {};

/* Luz azul que acompanha o cursor no hero. */
GC.initHeroGlow = function () {
  if (!GC.env.finePointer || GC.env.reducedMotion) return;
  var hero = GC.qs(".hero");
  var glow = GC.qs(".hero__glow");
  if (!hero || !glow) return;

  var x = 0;
  var y = 0;
  var paint = GC.rafThrottle(function () {
    glow.style.setProperty("--mx", x + "px");
    glow.style.setProperty("--my", y + "px");
  });

  hero.addEventListener("pointermove", function (event) {
    var rect = hero.getBoundingClientRect();
    x = event.clientX - rect.left;
    y = event.clientY - rect.top;
    paint();
  });
};

/* [data-tilt]: inclina o elemento em 3D na direção do mouse. */
GC.initTilt = function () {
  if (!GC.env.finePointer || GC.env.reducedMotion) return;

  GC.qsa("[data-tilt]").forEach(function (el) {
    var max = parseFloat(el.getAttribute("data-tilt")) || 6;

    el.addEventListener("pointermove", function (event) {
      var rect = el.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      el.classList.add("is-tilting");
      el.style.setProperty("--ry", (x * max * 2).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-y * max * 2).toFixed(2) + "deg");
    });

    el.addEventListener("pointerleave", function () {
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  });
};

/* .btn--magnetic: o botão é puxado de leve na direção do cursor. */
GC.initMagnetic = function () {
  if (!GC.env.finePointer || GC.env.reducedMotion) return;

  GC.qsa(".btn--magnetic").forEach(function (button) {
    button.addEventListener("pointermove", function (event) {
      var rect = button.getBoundingClientRect();
      var dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
      var dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
      button.style.setProperty("--tx", (dx * 14).toFixed(1) + "px");
      button.style.setProperty("--ty", (dy * 10).toFixed(1) + "px");
    });

    button.addEventListener("pointerleave", function () {
      button.style.setProperty("--tx", "0px");
      button.style.setProperty("--ty", "0px");
    });
  });
};
