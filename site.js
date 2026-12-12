/* Renders Shows & Events from site-config.js. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isHttp(u) { return /^https?:\/\//i.test(u); }

  /* ---------- Shows & Events ---------- */
  var cats = $("#event-cats");
  function fmtDate(d) {
    if (!d) return "Date to be announced";
    var dt = new Date(/T/.test(d) ? d : d + "T12:00:00");
    if (isNaN(dt)) return "Date to be announced";
    return dt.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
  }
  if (cats) {
    EVENT_CATEGORIES.forEach(function (c) {
      var box = el("article", "event-cat");
      box.setAttribute("aria-labelledby", "cat-" + c.id);
      var h = el("h3", null, c.title); h.id = "cat-" + c.id;
      box.appendChild(h);
      box.appendChild(el("p", "cat-blurb", c.blurb));
      var list = el("ul", "event-list");
      EVENTS.filter(function (e) { return e.category === c.id; }).forEach(function (e) {
        var li = el("li");
        li.appendChild(el("span", "ev-title", e.title));
        li.appendChild(el("span", "ev-date", fmtDate(e.date) + (e.endDate ? " – " + fmtDate(e.endDate) : "")));
        if (e.venue || e.city) {
          li.appendChild(el("span", "ev-date", [e.venue, e.city].filter(Boolean).join(", ")));
        } else {
          li.appendChild(el("span", "ev-status", e.status || "TBD"));
        }
        if (c.id === "metal" || (e.ticketUrl && isHttp(e.ticketUrl))) {
          var t = el("a", "ticket", c.id === "metal" ? "Tickets on Ticketmaster" : "Get Tickets");
          t.href = e.ticketUrl || TICKETMASTER_URL;
          t.target = "_blank"; t.rel = "noopener noreferrer";
          li.appendChild(t);
        }
        list.appendChild(li);
      });
      box.appendChild(list);
      cats.appendChild(box);
    });
  }

  /* Countdown tombstone */
  var tsDate = COUNTDOWN && COUNTDOWN.date ? new Date(COUNTDOWN.date) : null;
  if (tsDate && isNaN(tsDate)) tsDate = null;
  var tbd = $("#tomb-tbd"), clock = $("#tomb-clock"), label = $("#tomb-label");
  if (label) label.textContent = (COUNTDOWN && COUNTDOWN.label) || "Next event";
  function tick() {
    if (!tsDate) { tbd.hidden = false; clock.hidden = true; return; }
    var ms = tsDate - new Date();
    if (ms <= 0) { tbd.textContent = "It's happening now"; tbd.hidden = false; clock.hidden = true; return; }
    tbd.hidden = true; clock.hidden = false;
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    $("#cd-d").textContent = d; $("#cd-h").textContent = pad(h);
    $("#cd-m").textContent = pad(m); $("#cd-s").textContent = pad(sec);
  }
  if (tbd && clock) { tick(); if (tsDate) setInterval(tick, 1000); }
})();
