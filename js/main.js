/* ==========================================================================
   main.js — liga tudo. Carregar por último (depois dos outros .js).
   Se um módulo falhar, os outros continuam funcionando.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  [
    "initHeader",
    "initMenu",
    "initScrollSpy",
    "initSplitText",
    "initHero",
    "initReveal",
    "initSpot",
    "initParallax",
    "initHeroGlow",
    "initTilt",
    "initMagnetic",
    "initNextPill",
    "initCountdown",
    "initCalendar",
    "initLightbox",
    "initStack",
    "initContact"
  ].forEach(function (name) {
    try {
      if (typeof GC[name] === "function") GC[name]();
    } catch (error) {
      console.error("GC." + name + " falhou:", error);
    }
  });
});
