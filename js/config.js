/* ==========================================================================
   config.js — dados do GC e ajudantes comuns. Carregar PRIMEIRO.
   Para mudar número, mensagens, horários ou duração dos eventos, é só aqui.
   ========================================================================== */

window.GC = window.GC || {};

GC.config = {
  whatsapp: {
    number: "5585987990440",
    messages: {
      participar: "Oi! Quero conhecer o GC Ancorados.",
      responsavel: "Oi! Sou pai, mãe ou responsável e gostaria de saber mais sobre o GC Ancorados.",
      duvida: "Oi! Tenho uma dúvida sobre o GC Ancorados."
    }
  },

  // Fortaleza não tem horário de verão: UTC-3 o ano todo.
  timezoneOffsetHours: -3,

  // weekday: 0 = domingo ... 6 = sábado
  // durationMinutes: usada só no arquivo de agenda (.ics). Ajuste se souber a duração real.
  events: {
    gc: {
      key: "gc",
      file: "gc-ancorados.ics",
      title: "GC Ancorados",
      description: "Grupo de crescimento de adolescentes (15 a 17 anos). O local você recebe pelo WhatsApp: (85) 98799-0440.",
      location: "",
      weekday: 6,
      hour: 14,
      minute: 30,
      durationMinutes: 90
    },
    culto: {
      key: "culto",
      file: "culto-cc-videira-sul.ics",
      title: "Culto — CC Videira Sul",
      description: "Culto de domingo da CC Videira Sul.",
      location: "CC Videira Sul",
      weekday: 0,
      hour: 17,
      minute: 0,
      durationMinutes: 90
    }
  }
};

GC.env = {
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  finePointer: window.matchMedia("(hover: hover) and (pointer: fine)").matches
};

GC.qs = function (selector, root) {
  return (root || document).querySelector(selector);
};

GC.qsa = function (selector, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(selector));
};

/* Garante no máximo uma execução por quadro de animação. */
GC.rafThrottle = function (fn) {
  var waiting = false;
  return function () {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(function () {
      waiting = false;
      fn();
    });
  };
};

GC.whatsappLink = function (text) {
  return "https://wa.me/" + GC.config.whatsapp.number + "?text=" + encodeURIComponent(text);
};
