/* Mizfit Creationz events directory: state picker, Oddities & Dark Events / Band Concerts views.
   Data lives in events-data.js (EVENTS_DATA, EVENT_REGIONS). Plain JS, no dependencies. */
(function () {
  "use strict";
  var DATA = (typeof EVENTS_DATA !== "undefined" && Array.isArray(EVENTS_DATA)) ? EVENTS_DATA : [];
  var REGION_ORDER = (typeof EVENT_REGIONS !== "undefined" && EVENT_REGIONS) ? EVENT_REGIONS : {};
  var STATES = [
    ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],
    ["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],
    ["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],
    ["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],
    ["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],
    ["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],
    ["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],
    ["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],
    ["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"]
  ];
  var VIEWS = { oddities: "Oddities & Dark Events", band: "Band Concerts" };
  var KEY_STATE = "mizfitEventsState", KEY_VIEW = "mizfitEventsView";

  var $ = function (id) { return document.getElementById(id); };
  var stateSel = $("state-select"), regionSel = $("region-select"), search = $("search-input");
  var results = $("results"), status = $("results-status"), filters = $("filters");
  var tabs = { oddities: $("tab-oddities"), band: $("tab-band") };

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function stateName(code) { for (var i = 0; i < STATES.length; i++) if (STATES[i][0] === code) return STATES[i][1]; return code; }
  function isHttp(u) { return /^https?:\/\//i.test(u || ""); }
  function viewOf(e) { return e.category === "band" || (!e.category && e.type === "Metal show") ? "band" : "oddities"; }

  var current = { state: "", view: "oddities" };

  // Build the state dropdown: all 50 states + DC, with listing counts.
  STATES.forEach(function (s) {
    var o = el("option", null, s[1]);
    o.value = s[0];
    stateSel.appendChild(o);
  });

  function inState(code) { return DATA.filter(function (e) { return e.state === code; }); }
  function inView(list) { return list.filter(function (e) { return viewOf(e) === current.view; }); }

  function regionsFor(code, list) {
    var order = (REGION_ORDER[code] || []).slice();
    list.forEach(function (e) { if (e.region && order.indexOf(e.region) < 0) order.push(e.region); });
    return order;
  }

  function fillRegions(code, list) {
    var prev = regionSel.value;
    regionSel.innerHTML = "";
    var all = el("option", null, "All regions & cities"); all.value = "";
    regionSel.appendChild(all);
    regionsFor(code, list).forEach(function (r) {
      var og = document.createElement("optgroup"); og.label = r;
      var ro = el("option", null, "All of " + r); ro.value = "r:" + r; og.appendChild(ro);
      var cities = [];
      list.forEach(function (e) { if (e.region === r && cities.indexOf(e.city) < 0) cities.push(e.city); });
      cities.sort(function (a, b) { return a.localeCompare(b); });
      cities.forEach(function (c) { var co = el("option", null, c); co.value = "c:" + r + "|" + c; og.appendChild(co); });
      if (cities.length) regionSel.appendChild(og);
    });
    // regions missing from list? handled above. Keep previous choice if still present.
    regionSel.value = prev;
    if (regionSel.selectedIndex < 0) regionSel.value = "";
  }

  function sortEntries(a, b) {
    var ta = a.tail || 0, tb = b.tail || 0;
    if (ta !== tb) return ta - tb;
    var sa = a.startDate || "9999", sb = b.startDate || "9999";
    return sa.localeCompare(sb);
  }

  function card(e) {
    var li = el("li", "ev-card");
    var top = el("div", "ev-top");
    top.appendChild(el("h4", "ev-name", e.title));
    if (e.type) top.appendChild(el("span", "ev-type", e.type));
    li.appendChild(top);
    var where = [e.venue, e.city].filter(Boolean).join(", ");
    if (where) li.appendChild(el("p", "ev-where", where));
    if (e.dates) li.appendChild(el("p", "ev-when", e.dates));
    if (e.price) li.appendChild(el("p", "ev-price", e.price));
    if (isHttp(e.ticketUrl)) {
      var a = el("a", "ticket", "Get Tickets");
      a.href = e.ticketUrl; a.target = "_blank"; a.rel = "noopener sponsored";
      a.setAttribute("aria-label", "Get Tickets: " + e.title + " (opens in a new tab)");
      li.appendChild(a);
    }
    if (e.note) li.appendChild(el("p", "ev-note", e.note));
    return li;
  }

  function render() {
    results.innerHTML = "";
    var code = current.state;
    tabs.oddities.setAttribute("aria-selected", current.view === "oddities" ? "true" : "false");
    tabs.band.setAttribute("aria-selected", current.view === "band" ? "true" : "false");
    if (!code) {
      filters.hidden = true;
      status.textContent = "Pick your state to see what's near you.";
      return;
    }
    var stateList = inState(code);
    var list = inView(stateList);
    var viewName = VIEWS[current.view];
    if (!list.length) {
      filters.hidden = true;
      var empty = el("div", "ev-empty");
      empty.appendChild(el("p", "ev-empty-h", "No listings yet for " + stateName(code)));
      empty.appendChild(el("p", null, current.view === "band"
        ? "Band concerts for " + stateName(code) + " haven't been added yet. Check back soon, or try the Oddities & Dark Events tab."
        : "Oddities and dark events for " + stateName(code) + " haven't been added yet. Check back soon, or try the Band Concerts tab."));
      results.appendChild(empty);
      status.textContent = "";
      return;
    }
    filters.hidden = false;
    fillRegions(code, list);

    var pick = regionSel.value, q = search.value.trim().toLowerCase();
    var shown = list.filter(function (e) {
      if (pick.indexOf("r:") === 0 && e.region !== pick.slice(2)) return false;
      if (pick.indexOf("c:") === 0) { var p = pick.slice(2).split("|"); if (e.region !== p[0] || e.city !== p[1]) return false; }
      if (!q) return true;
      return [e.title, e.venue, e.city, e.region, e.dates, e.type, e.price].filter(Boolean).join(" ").toLowerCase().indexOf(q) >= 0;
    });
    status.textContent = shown.length + " of " + list.length + " " + viewName.toLowerCase() + " listings in " + stateName(code);

    if (!shown.length) {
      results.appendChild(el("p", "ev-empty", "Nothing matches that filter. Try clearing the search or choosing All regions & cities."));
      return;
    }
    regionsFor(code, shown).forEach(function (r) {
      var inRegion = shown.filter(function (e) { return e.region === r; });
      if (!inRegion.length) return;
      var rs = el("section", "ev-region");
      rs.appendChild(el("h3", "ev-region-h", r));
      var cities = [];
      inRegion.forEach(function (e) { if (cities.indexOf(e.city) < 0) cities.push(e.city); });
      cities.sort(function (a, b) { return a.localeCompare(b); });
      cities.forEach(function (c) {
        var cs = el("section", "ev-city");
        cs.appendChild(el("h4", "ev-city-h", c));
        var ul = el("ul", "ev-list");
        inRegion.filter(function (e) { return e.city === c; }).sort(sortEntries).forEach(function (e) { ul.appendChild(card(e)); });
        cs.appendChild(ul);
        rs.appendChild(cs);
      });
      results.appendChild(rs);
    });
  }

  function setView(v, keepFilters) {
    current.view = VIEWS[v] ? v : "oddities";
    store(KEY_VIEW, current.view);
    if (!keepFilters) { regionSel.value = ""; }
    render();
  }

  stateSel.addEventListener("change", function () {
    current.state = stateSel.value;
    store(KEY_STATE, current.state);
    regionSel.value = ""; search.value = "";
    render();
  });
  regionSel.addEventListener("change", render);
  search.addEventListener("input", render);
  tabs.oddities.addEventListener("click", function () { setView("oddities"); });
  tabs.band.addEventListener("click", function () { setView("band"); });
  [tabs.oddities, tabs.band].forEach(function (t) {
    t.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
        var next = current.view === "oddities" ? "band" : "oddities";
        setView(next); tabs[next].focus(); ev.preventDefault();
      }
    });
  });

  // Initial state: URL ?state=XX or ?view=band wins, then the remembered choice.
  var params = new URLSearchParams(location.search);
  var s0 = (params.get("state") || load(KEY_STATE) || "").toUpperCase();
  if (s0 && STATES.some(function (s) { return s[0] === s0; })) current.state = s0;
  stateSel.value = current.state;
  var v0 = params.get("view") || (location.hash === "#band" ? "band" : "") || load(KEY_VIEW) || "oddities";
  current.view = VIEWS[v0] ? v0 : "oddities";
  render();
})();
