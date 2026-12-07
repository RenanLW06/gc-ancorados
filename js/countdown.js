/* ==========================================================================
   countdown.js — próximo encontro: aviso no topo, contagem regressiva
   e arquivo de agenda (.ics). Os horários ficam em config.js.
   ========================================================================== */

window.GC = window.GC || {};

/* Próxima vez (em milissegundos UTC) que o evento acontece. */
GC.nextOccurrence = function (ev) {
  var offset = GC.config.timezoneOffsetHours * 36e5;
  var shifted = Date.now() + offset; // relógio de Fortaleza, lido como UTC
  var now = new Date(shifted);
  var start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), ev.hour, ev.minute, 0);
  var target = start + ((ev.weekday - now.getUTCDay() + 7) % 7) * 864e5;
  if (target <= shifted) target += 7 * 864e5;
  return target - offset;
};

GC.pad = function (n) {
  return String(n).padStart(2, "0");
};

GC.formatHour = function (ev) {
  return ev.hour + "h" + (ev.minute ? GC.pad(ev.minute) : "");
};

/* Texto do aviso: "Hoje tem GC!", "Rolando agora!" ou "Próximo GC em ...". */
GC.describeWait = function (ev) {
  var offset = GC.config.timezoneOffsetHours * 36e5;
  var now = Date.now();
  var next = GC.nextOccurrence(ev);
  var lastStart = next - 7 * 864e5;

  if (now >= lastStart && now < lastStart + ev.durationMinutes * 6e4) {
    return "Rolando agora! O GC começou às " + GC.formatHour(ev);
  }

  var ms = next - now;
  var days = Math.floor(ms / 864e5);
  var hours = Math.floor((ms % 864e5) / 36e5);
  var minutes = Math.floor((ms % 36e5) / 6e4);
  var sameDay = Math.floor((next + offset) / 864e5) === Math.floor((now + offset) / 864e5);

  var wait;
  if (days > 0) wait = days + (days > 1 ? " dias" : " dia") + (hours ? " e " + hours + " h" : "");
  else if (hours > 0) wait = hours + " h" + (minutes ? " " + minutes + " min" : "");
  else wait = Math.max(1, minutes) + " min";

  if (sameDay) return "Hoje tem GC! Começa em " + wait;
  return "Próximo GC em " + wait;
};

GC.initNextPill = function () {
  var pill = GC.qs("#next-pill");
  var text = pill && GC.qs("[data-next-text]", pill);
  if (!text) return;

  function render() {
    text.textContent = GC.describeWait(GC.config.events.gc);
    pill.hidden = false;
  }

  render();
  window.setInterval(render, 30000);
};

/* Contagem regressiva com segundos. Só roda enquanto está visível na tela. */
GC.initCountdown = function () {
  GC.qsa("[data-countdown]").forEach(function (box) {
    var ev = GC.config.events[box.getAttribute("data-countdown")];
    if (!ev) return;

    var cells = {
      d: GC.qs('[data-cd="d"]', box),
      h: GC.qs('[data-cd="h"]', box),
      m: GC.qs('[data-cd="m"]', box),
      s: GC.qs('[data-cd="s"]', box)
    };

    function tick() {
      var total = Math.max(0, Math.floor((GC.nextOccurrence(ev) - Date.now()) / 1000));
      cells.d.textContent = GC.pad(Math.floor(total / 86400));
      cells.h.textContent = GC.pad(Math.floor((total % 86400) / 3600));
      cells.m.textContent = GC.pad(Math.floor((total % 3600) / 60));
      cells.s.textContent = GC.pad(total % 60);
    }

    tick();
    if (!("IntersectionObserver" in window)) return;

    var timer = null;
    var onScreen = false;

    function sync() {
      var shouldRun = onScreen && !document.hidden;
      if (shouldRun && !timer) {
        tick();
        timer = window.setInterval(tick, 1000);
      } else if (!shouldRun && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      sync();
    }).observe(box);

    document.addEventListener("visibilitychange", sync);
  });
};

/* ---------- Arquivo de agenda (.ics) ---------- */

GC.escapeICS = function (text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
};

GC.icsDate = function (ms) {
  var d = new Date(ms);
  return (
    d.getUTCFullYear() + GC.pad(d.getUTCMonth() + 1) + GC.pad(d.getUTCDate()) +
    "T" + GC.pad(d.getUTCHours()) + GC.pad(d.getUTCMinutes()) + "00Z"
  );
};

GC.buildICS = function (ev) {
  var start = GC.nextOccurrence(ev);
  var end = start + ev.durationMinutes * 6e4;
  var day = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"][ev.weekday];

  var lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GC Ancorados//Site//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + ev.key + "-" + GC.config.whatsapp.number + "@gc-ancorados",
    "DTSTAMP:" + GC.icsDate(Date.now()),
    "DTSTART:" + GC.icsDate(start),
    "DTEND:" + GC.icsDate(end),
    "RRULE:FREQ=WEEKLY;BYDAY=" + day,
    "SUMMARY:" + GC.escapeICS(ev.title),
    "DESCRIPTION:" + GC.escapeICS(ev.description)
  ];

  if (ev.location) lines.push("LOCATION:" + GC.escapeICS(ev.location));
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
};

GC.initCalendar = function () {
  GC.qsa("[data-calendar]").forEach(function (button) {
    button.addEventListener("click", function () {
      var ev = GC.config.events[button.getAttribute("data-calendar")];
      if (!ev) return;

      var blob = new Blob([GC.buildICS(ev)], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = ev.file;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

      var label = GC.qs("[data-label]", button);
      if (!label) return;
      var original = label.textContent;
      label.textContent = "Arquivo baixado";
      window.setTimeout(function () { label.textContent = original; }, 2500);
    });
  });
};
