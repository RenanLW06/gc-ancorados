/* ==========================================================================
   gallery.js — pilha de fotos (arrastar / tocar / setas) e foto ampliada
   ========================================================================== */

window.GC = window.GC || {};

/* ---------- Foto ampliada ---------- */
GC.initLightbox = function () {
  var dialog = GC.qs("#lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  var image = GC.qs(".lightbox__img", dialog);
  var count = GC.qs("[data-lightbox-count]", dialog);

  // lista de fotos únicas, na ordem em que aparecem na página
  var photos = [];
  GC.qsa("[data-lightbox], .stack__card[data-full]").forEach(function (el) {
    var full = el.getAttribute("data-full");
    if (!full || photos.some(function (p) { return p.full === full; })) return;
    var img = GC.qs("img", el);
    photos.push({ full: full, alt: el.getAttribute("data-alt") || (img ? img.alt : "") });
  });
  if (!photos.length) return;

  var index = 0;

  function show(i) {
    index = (i + photos.length) % photos.length;
    image.src = photos[index].full;
    image.alt = photos[index].alt;
    count.textContent = index + 1 + " / " + photos.length;
  }

  GC.openLightbox = function (full) {
    var found = photos.findIndex(function (p) { return p.full === full; });
    show(found > -1 ? found : 0);
    dialog.showModal();
  };

  GC.qsa("[data-lightbox]").forEach(function (button) {
    button.addEventListener("click", function () {
      GC.openLightbox(button.getAttribute("data-full"));
    });
  });

  GC.qs("[data-lightbox-prev]", dialog).addEventListener("click", function () { show(index - 1); });
  GC.qs("[data-lightbox-next]", dialog).addEventListener("click", function () { show(index + 1); });
  GC.qs("[data-lightbox-close]", dialog).addEventListener("click", function () { dialog.close(); });

  // clicar fora da foto fecha
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
};

/* ---------- Pilha de fotos ---------- */
GC.initStack = function () {
  var root = GC.qs("[data-stack]");
  if (!root) return;

  var area = GC.qs(".stack__cards", root);
  var cards = GC.qsa(".stack__card", root);
  var counter = GC.qs("[data-stack-counter]", root);
  var total = cards.length;
  var current = 0;
  var busy = false;

  function paint() {
    cards.forEach(function (card, i) {
      var position = (i - current + total) % total;
      card.setAttribute("data-pos", position);
      card.setAttribute("aria-hidden", position === 0 ? "false" : "true");
    });
    counter.textContent = current + 1 + " / " + total;
  }

  function go(direction) {
    if (busy) return;

    if (direction > 0 && !GC.env.reducedMotion) {
      // a foto da frente "voa" para o lado e vai para o fundo da pilha
      busy = true;
      var top = cards[current];
      top.classList.add("is-leaving");
      window.setTimeout(function () {
        top.classList.remove("is-leaving");
        current = (current + 1) % total;
        paint();
        busy = false;
      }, 320);
      return;
    }

    current = (current + direction + total) % total;
    paint();
  }

  GC.qs("[data-stack-next]", root).addEventListener("click", function () { go(1); });
  GC.qs("[data-stack-prev]", root).addEventListener("click", function () { go(-1); });
  GC.qs("[data-stack-open]", root).addEventListener("click", function () {
    if (GC.openLightbox) GC.openLightbox(cards[current].getAttribute("data-full"));
  });

  area.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
  });

  // arrastar (ou tocar) na pilha
  var startX = null;
  area.addEventListener("pointerdown", function (event) { startX = event.clientX; });
  area.addEventListener("pointerup", function (event) {
    if (startX === null) return;
    var dx = event.clientX - startX;
    startX = null;
    if (dx < -40) go(1);
    else if (dx > 40) go(-1);
    else if (Math.abs(dx) < 8) go(1); // toque simples também passa a foto
  });
  area.addEventListener("pointercancel", function () { startX = null; });

  paint();
};
