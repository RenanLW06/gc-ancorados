/* ==========================================================================
   contact.js — escolha do assunto: troca a prévia e o link do WhatsApp
   As mensagens ficam em config.js.
   ========================================================================== */

window.GC = window.GC || {};

GC.initContact = function () {
  var chooser = GC.qs("[data-wa-chooser]");
  var preview = GC.qs("[data-wa-preview]");
  var links = GC.qsa("[data-wa-link]");
  if (!chooser || !preview) return;

  function apply(key) {
    var message = GC.config.whatsapp.messages[key];
    if (!message) return;
    preview.textContent = message;
    links.forEach(function (link) { link.href = GC.whatsappLink(message); });
  }

  chooser.addEventListener("change", function (event) {
    if (event.target.name === "assunto") apply(event.target.value);
  });

  var checked = GC.qs("input:checked", chooser);
  if (checked) apply(checked.value);
};
