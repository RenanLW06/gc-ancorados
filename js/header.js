/* ==========================================================================
   header.js — cabeçalho: sombra ao rolar, barra de progresso,
   menu do celular e destaque da seção atual no menu.
   ========================================================================== */

window.GC = window.GC || {};

GC.initHeader = function () {
  var header = GC.qs("#site-header");
  if (!header) return;

  var update = GC.rafThrottle(function () {
    var y = window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    header.classList.toggle("is-scrolled", y > 8);
    header.style.setProperty("--p", progress.toFixed(4));
  });

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
};

GC.initMenu = function () {
  var toggle = GC.qs(".menu-toggle");
  var nav = GC.qs("#menu");
  var label = GC.qs("[data-menu-label]");
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // fecha ao escolher um link
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  // fecha com Esc (devolvendo o foco ao botão) e ao clicar fora
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (toggle.getAttribute("aria-expanded") === "true" && !event.target.closest("#site-header")) {
      setOpen(false);
    }
  });

  // ao voltar para tela larga, o menu volta ao normal
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (event) {
    if (event.matches) setOpen(false);
  });
};

/* Marca no menu a seção que está no meio da tela. */
GC.initScrollSpy = function () {
  if (!("IntersectionObserver" in window)) return;

  var links = GC.qsa('.site-nav a[href^="#"]');
  var byId = {};
  links.forEach(function (link) {
    byId[link.getAttribute("href").slice(1)] = link;
  });

  var active = null;

  function apply() {
    links.forEach(function (link) {
      if (byId[active] === link) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) active = entry.target.id;
      else if (active === entry.target.id) active = null;
    });
    apply();
  }, { rootMargin: "-45% 0px -50% 0px" });

  Object.keys(byId).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) observer.observe(section);
  });
};
