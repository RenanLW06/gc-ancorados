/* ==========================================================================
   animations.js — animações ligadas à rolagem da página
   O site funciona normalmente com tudo isto desligado.
   ========================================================================== */

window.GC = window.GC || {};

/* [data-reveal]: aparece suavemente ao entrar na tela. */
GC.initReveal = function () {
  var items = GC.qsa("[data-reveal]");
  if (!items.length) return;

  if (GC.env.reducedMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  items.forEach(function (el) { observer.observe(el); });
};

/* [data-split]: separa o texto em letras para o título entrar letra por letra. */
GC.initSplitText = function () {
  GC.qsa("[data-split]").forEach(function (el) {
    var text = el.textContent.trim();
    var wrap = document.createElement("span");
    wrap.setAttribute("aria-hidden", "true");

    text.split("").forEach(function (character, index) {
      var span = document.createElement("span");
      span.className = "char";
      span.style.setProperty("--i", index);
      span.textContent = character === " " ? " " : character;
      wrap.appendChild(span);
    });

    el.textContent = "";
    el.appendChild(wrap);
  });
};

/* Dispara a entrada do título quando a página termina de carregar. */
GC.initHero = function () {
  var hero = GC.qs(".hero");
  if (!hero) return;
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () { hero.classList.add("is-loaded"); });
  });
};

/* [data-spot]: marca o item que passa pelo meio da tela (is-active).
   data-spot="keep" mantém marcado depois que passa. */
GC.initSpot = function () {
  var items = GC.qsa("[data-spot]");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-active"); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var keep = entry.target.getAttribute("data-spot") === "keep";
      if (entry.isIntersecting) entry.target.classList.add("is-active");
      else if (!keep) entry.target.classList.remove("is-active");
    });
  }, { rootMargin: "-35% 0px -35% 0px" });

  items.forEach(function (el) { observer.observe(el); });
};

/* [data-parallax]: a imagem de fundo se move mais devagar que a página. */
GC.initParallax = function () {
  if (GC.env.reducedMotion) return;
  var items = GC.qsa("[data-parallax]");
  if (!items.length || !("IntersectionObserver" in window)) return;

  var visible = [];

  var update = GC.rafThrottle(function () {
    var viewport = window.innerHeight;
    visible.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var progress = (rect.top + rect.height / 2 - viewport / 2) / (viewport / 2 + rect.height / 2);
      progress = Math.max(-1, Math.min(1, progress));
      el.style.setProperty("--py", (progress * -36).toFixed(1) + "px");
    });
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var index = visible.indexOf(entry.target);
      if (entry.isIntersecting && index === -1) visible.push(entry.target);
      if (!entry.isIntersecting && index > -1) visible.splice(index, 1);
    });
    update();
  });

  items.forEach(function (el) { observer.observe(el); });
  window.addEventListener("scroll", update, { passive: true });
};
