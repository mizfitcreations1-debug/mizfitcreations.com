
/* Missing Mic preview: client-side only. All data stays in this browser's localStorage. */
(function () {
  "use strict";
  var KEY = "missingmic.v1";
  var SAMPLES = [
    { id: "s1", type: "band", name: "Sample Band: Velvet Static", city: "Tucson, AZ", genre: "Rock", roles: ["Drums"], level: "Intermediate", desc: "Example listing: four-piece rock band looking for a drummer for weekly practice and local shows.", contact: "", sample: true },
    { id: "s2", type: "band", name: "Sample Band: Graveyard Shift", city: "Tampa, FL", genre: "Metal", roles: ["Vocals / Mic", "Bass"], level: "Experienced", desc: "Example listing: metal band missing a vocalist and a bassist.", contact: "", sample: true },
    { id: "s3", type: "musician", name: "Sample Musician: J.", city: "Tucson, AZ", genre: "", genres: ["Rock", "Alternative"], roles: ["Guitar"], level: "Intermediate", desc: "Example listing: guitarist looking for a band to write and play with.", contact: "", link: "", sample: true },
    { id: "s4", type: "musician", name: "Sample Musician: R.", city: "Tampa, FL", genre: "", genres: ["Metal", "Punk"], roles: ["Vocals / Mic"], level: "Experienced", desc: "Example listing: vocalist looking for a metal or punk band.", contact: "", link: "", sample: true },
    { id: "s5", type: "musician", name: "Sample Musician: M.", city: "Orlando, FL", genre: "", genres: ["Jazz", "Blues"], roles: ["Keys"], level: "Beginner", desc: "Example listing: keyboard player looking for a relaxed jam band.", contact: "", link: "", sample: true }
  ];

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var d = JSON.parse(raw); return { posts: d.posts || [], saved: d.saved || [], hideSamples: !!d.hideSamples }; }
    } catch (e) {}
    return { posts: [], saved: [], hideSamples: false };
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  var data = load();

  function $(id) { return document.getElementById(id); }
  function all() { return (data.hideSamples ? [] : SAMPLES).concat(data.posts); }
  function genresOf(x) { return x.type === "band" ? [x.genre] : (x.genres || []); }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function card(x, savedView) {
    var c = el("article", "listing");
    c.appendChild(el("span", "kind", x.type === "band" ? "Band opening" : "Musician"));
    var h = el("h3", null, x.name);
    if (x.sample) h.appendChild(el("span", "sample-tag", "Sample"));
    c.appendChild(h);
    var g = genresOf(x).join(", ");
    c.appendChild(el("p", "meta", [x.city, g, x.level].filter(Boolean).join(" \u2022 ")));
    var chips = el("div", "chips");
    (x.roles || []).forEach(function (r) { chips.appendChild(el("span", "chip" + (x.type === "band" ? " need" : ""), (x.type === "band" ? "Needs: " : "Plays: ") + r)); });
    c.appendChild(chips);
    if (x.desc) c.appendChild(el("p", null, x.desc));
    if (x.link && /^https?:\/\//i.test(x.link)) {
      var p = el("p"); var a = el("a", null, "Music / video link"); a.href = x.link; a.target = "_blank"; a.rel = "noopener noreferrer nofollow"; p.appendChild(a); c.appendChild(p);
    }
    var row = el("p");
    var isSaved = data.saved.indexOf(x.id) !== -1;
    var sb = el("button", "btn small", isSaved ? "Saved \u2713" : "Save match"); sb.type = "button";
    sb.setAttribute("aria-pressed", isSaved ? "true" : "false");
    sb.addEventListener("click", function () {
      var i = data.saved.indexOf(x.id);
      if (i === -1) data.saved.push(x.id); else data.saved.splice(i, 1);
      save(data); render();
    });
    row.appendChild(sb);
    if (x.contact) {
      var cb = el("button", "btn small", "Show contact"); cb.type = "button";
      var box = el("div", "contact-box", "Contact: " + x.contact);
      cb.addEventListener("click", function () { box.classList.toggle("show"); cb.textContent = box.classList.contains("show") ? "Hide contact" : "Show contact"; });
      row.appendChild(cb); c.appendChild(row); c.appendChild(box);
    } else { c.appendChild(row); }
    if (!x.sample && !savedView) {
      var db = el("button", "btn small", "Delete my listing"); db.type = "button";
      db.addEventListener("click", function () {
        data.posts = data.posts.filter(function (p) { return p.id !== x.id; });
        data.saved = data.saved.filter(function (s) { return s !== x.id; });
        save(data); render();
      });
      row.appendChild(db);
    }
    if (!x.sample) c.appendChild(el("p", "meta", "Posted on this device"));
    return c;
  }

  function matches(x) {
    var t = $("f-type").value, r = $("f-role").value, g = $("f-genre").value;
    var city = $("f-city").value.trim().toLowerCase(), q = $("f-q").value.trim().toLowerCase();
    if (t && x.type !== t) return false;
    if (r && (x.roles || []).indexOf(r) === -1) return false;
    if (g && genresOf(x).indexOf(g) === -1) return false;
    if (city && (x.city || "").toLowerCase().indexOf(city) === -1) return false;
    if (q) {
      var hay = [x.name, x.desc, x.city, genresOf(x).join(" "), (x.roles || []).join(" ")].join(" ").toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function render() {
    var res = $("results"); res.innerHTML = "";
    var list = all().filter(matches);
    list.forEach(function (x) { res.appendChild(card(x, false)); });
    if (!list.length) res.appendChild(el("p", null, "No listings match these filters yet. Try clearing a filter, or post your own."));
    $("result-count").textContent = list.length + (list.length === 1 ? " listing" : " listings");
    var sl = $("saved-list"); sl.innerHTML = "";
    var saved = all().filter(function (x) { return data.saved.indexOf(x.id) !== -1; });
    saved.forEach(function (x) { sl.appendChild(card(x, true)); });
    if (!saved.length) sl.appendChild(el("p", null, "No saved matches yet. Tap \"Save match\" on any listing."));
    $("saved-count").textContent = String(saved.length);
  }

  var tabs = ["browse", "band", "musician", "saved"];
  function show(name) {
    tabs.forEach(function (t) {
      $("tab-" + t).setAttribute("aria-selected", t === name ? "true" : "false");
      $("view-" + t).hidden = t !== name;
    });
  }
  tabs.forEach(function (t) { $("tab-" + t).addEventListener("click", function () { show(t); }); });

  ["f-type", "f-role", "f-genre"].forEach(function (id) { $(id).addEventListener("change", render); });
  ["f-city", "f-q"].forEach(function (id) { $(id).addEventListener("input", render); });
  $("clear-filters").addEventListener("click", function () {
    ["f-type", "f-role", "f-genre", "f-city", "f-q"].forEach(function (id) { $(id).value = ""; });
    render();
  });

  function checked(name) {
    return Array.prototype.map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; });
  }
  function uid() { return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  $("form-band").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("b-name").value.trim(), city = $("b-city").value.trim(), genre = $("b-genre").value, needs = checked("b-needs");
    var msg = $("msg-band");
    if (!name || !city || !genre || !needs.length) { msg.textContent = "Please add the band name, city, genre and at least one player needed."; return; }
    data.posts.push({ id: uid(), type: "band", name: name, city: city, genre: genre, roles: needs, level: $("b-level").value, desc: $("b-desc").value.trim(), contact: $("b-contact").value.trim(), sample: false });
    var ok = save(data);
    e.target.reset();
    msg.textContent = ok ? "Opening posted on this device." : "Posted for this visit, but this browser did not allow saving.";
    render(); show("browse");
  });

  $("form-musician").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("m-name").value.trim(), city = $("m-city").value.trim(), plays = checked("m-plays"), genres = checked("m-genres");
    var link = $("m-link").value.trim();
    var msg = $("msg-musician");
    if (!name || !city || !plays.length || !genres.length) { msg.textContent = "Please add your name, city, at least one instrument and at least one genre."; return; }
    if (link && !/^https?:\/\//i.test(link)) { msg.textContent = "Links should start with https://"; return; }
    data.posts.push({ id: uid(), type: "musician", name: name, city: city, genre: "", genres: genres, roles: plays, level: $("m-level").value, desc: $("m-desc").value.trim(), contact: $("m-contact").value.trim(), link: link, sample: false });
    var ok = save(data);
    e.target.reset();
    msg.textContent = ok ? "Profile posted on this device." : "Posted for this visit, but this browser did not allow saving.";
    render(); show("browse");
  });

  $("clear-data").addEventListener("click", function () {
    if (!window.confirm("Clear all Missing Mic listings and saved matches stored on this device?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    data = { posts: [], saved: [], hideSamples: false };
    render();
    $("msg-data").textContent = "Missing Mic data on this device was cleared.";
  });

  /* PWA: service worker + install prompt */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e; $("install-btn").hidden = false;
  });
  $("install-btn").addEventListener("click", function () {
    if (!deferred) return;
    deferred.prompt();
    deferred.userChoice.then(function () { deferred = null; $("install-btn").hidden = true; });
  });

  render();
})();
