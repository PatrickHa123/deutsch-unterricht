(function () {
  "use strict";
  var D = window.RS;
  var STUFEN = ["Basis", "Profi", "Expert:in"];
  var STUFEN_IC = ["🟢", "🟡", "🔴"];
  var FACES = ["😟", "🙁", "🙂", "😎"];
  var app = document.getElementById("app");

  /* ---------- Speicher ---------- */
  function fresh() {
    return { name: "", start: null, checkin: { self: [0, 0, 0, 0], quiz: [null, null, null, null], done: false },
             lv: {}, checkout: { self: [0, 0, 0, 0], starter: "", text: "", done: false } };
  }
  var S = fresh();
  try { var raw = localStorage.getItem(D.storageKey); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
  function save() { try { localStorage.setItem(D.storageKey, JSON.stringify(S)); } catch (e) {} }

  /* ---------- Hilfen ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "html") el.innerHTML = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else if (k === "style" && typeof attrs[k] === "object") Object.assign(el.style, attrs[k]);
      else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function totalXP() { return Object.keys(S.lv).reduce(function (s, k) { return s + (S.lv[k].xp || 0); }, 0); }
  function rang(xp) { var r = D.raenge[0]; D.raenge.forEach(function (x) { if (xp >= x.xp) r = x; }); return r; }
  function nextRang(xp) { for (var i = 0; i < D.raenge.length; i++) if (D.raenge[i].xp > xp) return D.raenge[i]; return null; }
  function key(mi, li) { return "m" + mi + "l" + li; }
  function levelsDone(mi) { return [0, 1, 2].filter(function (li) { return S.lv[key(mi, li)]; }).length; }
  function badge(mi) { return levelsDone(mi) >= 2; }
  function bossOpen() { return D.missionen.every(function (m, mi) { return levelsDone(mi) >= 1; }); }
  function starStr(r) { if (!r) return "–"; if (r.sol) return "👀"; return "⭐".repeat(r.stars); }
  function toast(msg, ms) {
    var t = h("div", { class: "toast", html: msg }); document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 2600);
  }
  function maxXP() {
    var s = 0; D.missionen.forEach(function (m) { m.level.forEach(function (l) { s += l.xp; }); });
    return s + D.boss.teil1.xp + D.boss.teil2.xp;
  }

  /* ---------- Konfetti ---------- */
  function confetti() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = h("canvas", { id: "confetti" }); document.body.appendChild(c);
    var ctx = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    var cols = ["#ffb300", "#ff7043", "#7c5cff", "#1b9e5a", "#0277bd", "#d81b60"];
    var P = []; for (var i = 0; i < 140; i++) P.push({ x: c.width / 2, y: c.height * .35, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 3, s: 5 + Math.random() * 6, c: cols[i % cols.length], r: Math.random() * 6 });
    var t0 = performance.now();
    (function f(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .45; p.r += .2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore(); });
      if (t - t0 < 1800) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  /* ---------- XP vergeben ---------- */
  function award(k, rec) {
    var before = totalXP(), oldR = rang(before), old = S.lv[k];
    if (!old || rec.xp > old.xp || (old.sol && !rec.sol)) S.lv[k] = rec;
    save(); topbar();
    var gained = totalXP() - before;
    var nr = rang(totalXP());
    if (gained > 0) {
      var p = document.querySelector(".pill.xp"); if (p) { p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); }
    }
    if (nr.name !== oldR.name) setTimeout(function () { toast(nr.icon + " Neuer Rang: <b>" + nr.name + "</b>!", 3200); confetti(); }, 700);
    return gained;
  }

  /* ---------- Kopfleiste ---------- */
  var tb = h("header", { class: "topbar" }); document.body.insertBefore(tb, app);
  function topbar() {
    var xp = totalXP(), r = rang(xp);
    tb.innerHTML = "";
    tb.appendChild(h("button", { class: "brand", onclick: function () { go(S.start ? "map" : "start"); }, html: "✍️ <b>Rechtschreib-</b><span>Mission</span>" }));
    tb.appendChild(h("span", { class: "sp" }));
    if (S.start) {
      var min = Math.floor((Date.now() - S.start) / 60000);
      tb.appendChild(h("span", { class: "pill", title: "Zeit seit dem Start", text: "⏱ " + min + " min" }));
    }
    tb.appendChild(h("button", { class: "pill", onclick: glossar, "aria-label": "Glossar öffnen", text: "📖 Glossar" }));
    tb.appendChild(h("span", { class: "pill xp", title: r.name, text: r.icon + " " + xp + " XP" }));
  }
  setInterval(topbar, 30000);

  function modal(title, content) {
    var m = h("div", { class: "modal", onclick: function (e) { if (e.target === m) m.remove(); } });
    var sh = h("div", { class: "sheet", role: "dialog", "aria-label": title }, [
      h("div", { class: "row" }, [h("h2", { style: { margin: 0, flex: 1 }, text: title }), h("button", { class: "btn sec", onclick: function () { m.remove(); }, text: "Schließen" })]),
      content
    ]);
    m.appendChild(sh); document.body.appendChild(m);
  }
  function glossar() {
    var dl = h("dl", { class: "gl" });
    D.glossar.forEach(function (g) {
      dl.appendChild(h("dt", { text: g[0] }));
      dl.appendChild(h("dd", { html: g[1] + "<br><span class='ex'>" + g[2] + "</span>" }));
    });
    modal("📖 Glossar – Fachbegriffe", dl);
  }

  /* ---------- Router ---------- */
  function go(view, arg) {
    app.innerHTML = ""; window.scrollTo(0, 0);
    ({ start: vStart, checkin: vCheckin, map: vMap, mission: vMission, boss: vBoss, checkout: vCheckout, report: vReport })[view](arg);
    topbar();
  }

  /* ---------- Start ---------- */
  function vStart() {
    app.appendChild(h("section", { class: "hero" }, [
      h("div", { class: "big", text: "🚀✍️" }),
      h("h1", { text: D.titel }),
      h("p", { text: "Die Klassenarbeit ist geschafft – jetzt wirst du zum Rechtschreib-Profi! Vier Missionen, eine Bossrunde, drei Schwierigkeitsstufen. Du arbeitest allein und kontrollierst dich selbst." })
    ]));
    var name = h("input", { type: "text", id: "nm", placeholder: "z. B. Emma", value: S.name || "", maxlength: "30", autocomplete: "off" });
    app.appendChild(h("div", { class: "card" }, [
      h("h2", { text: "🗺️ Dein Plan für 120 Minuten" }),
      h("div", { class: "plan", html:
        "<div><b>10 min</b>Check-in: Was kann ich schon?</div>" +
        "<div><b>4 × 20 min</b>Missionen 1–4<br><span class='small muted'>je Mission mindestens 2 Stufen</span></div>" +
        "<div><b>15 min</b>Bossrunde gegen den Chatbot</div>" +
        "<div><b>10 min</b>Check-out &amp; Missionsbericht (Screenshot)</div>" }),
      h("p", { class: "small muted", html: "So funktioniert’s: Jede Mission hat die Stufen 🟢 Basis, 🟡 Profi und 🔴 Expert:in. Du wählst selbst. Nach jedem „Prüfen“ siehst du, was stimmt. Brauchst du Hilfe, nutze die 💡 Tipps oder die Regelkarte. Für richtige Lösungen bekommst du XP – beim ersten Versuch am meisten." }),
      h("label", { class: "lbl", for: "nm", text: "Dein Vorname (erscheint auf deinem Missionsbericht)" }),
      name,
      h("div", { class: "row mt" }, [
        h("button", { class: "btn", onclick: function () {
          S.name = name.value.trim(); if (!S.start) S.start = Date.now(); save();
          go(S.checkin.done ? "map" : "checkin");
        }, text: S.start ? "Weiter geht’s →" : "Mission starten →" })
      ])
    ]));
    if (S.start) {
      var conf = false, rb = h("button", { class: "btn ghost", text: "Neu starten (alles löschen)" });
      rb.addEventListener("click", function () {
        if (!conf) { conf = true; rb.textContent = "Wirklich alles löschen? Nochmal tippen"; return; }
        S = fresh(); save(); go("start");
      });
      app.appendChild(h("div", { class: "center" }, [rb]));
    }
    footer();
  }
  function footer() {
    app.appendChild(h("p", { class: "foot", html: "Deutsch · Jahrgang 7 · Kaiserin-Augusta-Schule Köln · <a href='lehrer/'>Lehrerversion</a> · <a href='../../impressum.html'>Impressum</a> · <a href='../../datenschutz.html'>Datenschutz</a>" }));
  }

  /* ---------- Selbsteinschätzung ---------- */
  function selfGrid(arr, onchange) {
    var g = h("div", { class: "self" });
    D.missionen.forEach(function (m, i) {
      g.appendChild(h("div", { html: m.icon + " <b>" + m.titel + "</b>" }));
      var f = h("div", { class: "faces", role: "group", "aria-label": "Wie sicher bist du bei " + m.titel + "?" });
      FACES.forEach(function (fc, v) {
        var b = h("button", { class: arr[i] === v + 1 ? "on" : "", "aria-label": ["gar nicht sicher", "eher unsicher", "ziemlich sicher", "sehr sicher"][v], text: fc });
        b.addEventListener("click", function () { arr[i] = v + 1; save(); [].forEach.call(f.children, function (x, j) { x.className = j === v ? "on" : ""; }); onchange && onchange(); });
        f.appendChild(b);
      });
      g.appendChild(f);
    });
    return g;
  }

  /* ---------- Check-in ---------- */
  function vCheckin() {
    app.appendChild(h("section", { class: "hero" }, [h("div", { class: "big", text: "🧭" }), h("h1", { text: "Check-in" }),
      h("p", { text: "Wie lief es in der Klassenarbeit? Schätze dich ehrlich ein – niemand außer dir sieht das." })]));
    var go_btn = h("button", { class: "btn", text: "Zu den Missionen →" });
    function ready() { go_btn.disabled = !(S.checkin.self.every(Boolean) && S.checkin.quiz.every(function (x) { return x !== null; })); }
    app.appendChild(h("div", { class: "card" }, [h("h2", { text: "1 · Wie sicher fühlst du dich?" }), selfGrid(S.checkin.self, ready),
      h("p", { class: "small muted", text: "😟 gar nicht sicher · 🙁 eher unsicher · 🙂 ziemlich sicher · 😎 sehr sicher" })]));
    var qc = h("div", { class: "card" }, [h("h2", { text: "2 · Blitz-Check: Vier Fragen" }), h("p", { class: "small muted", text: "Nur ein Versuch pro Frage. Danach bekommst du eine Empfehlung, mit welcher Stufe du startest." })]);
    D.checkin.forEach(function (q, qi) {
      var box = h("div", { class: "q" }), os = h("div", { class: "opts" });
      box.appendChild(h("div", { class: "qt", text: (qi + 1) + ". " + q.q }));
      q.opts.forEach(function (o, oi) {
        var b = h("button", { class: "opt", text: o });
        b.addEventListener("click", function () {
          if (S.checkin.quiz[qi] !== null) return;
          S.checkin.quiz[qi] = oi === q.a; save(); show(); ready();
        });
        os.appendChild(b);
      });
      box.appendChild(os);
      var why = h("div", { class: "why" }); box.appendChild(why);
      function show() {
        var v = S.checkin.quiz[qi]; if (v === null) return;
        [].forEach.call(os.children, function (b, oi) { if (oi === q.a) b.classList.add("ok"); b.disabled = true; });
        why.innerHTML = (v ? "✅ Richtig! " : "❌ Nicht ganz. ") + q.why;
        why.style.color = v ? "" : "#8c1d1d";
      }
      show();
      qc.appendChild(box);
    });
    app.appendChild(qc);
    go_btn.addEventListener("click", function () { S.checkin.done = true; save(); go("map"); confetti(); });
    app.appendChild(h("div", { class: "center" }, [go_btn])); ready();
  }
  function empfehlung(mi) {
    var q = D.checkin.findIndex(function (x) { return x.mission === mi; });
    var ok = S.checkin.quiz[q], self = S.checkin.self[mi];
    if (ok === null || ok === undefined) return null;
    return ok && self >= 3 ? 1 : 0;
  }

  /* ---------- Missionskarte ---------- */
  function vMap() {
    var xp = totalXP(), r = rang(xp), n = nextRang(xp);
    var doneLv = Object.keys(S.lv).length;
    app.appendChild(h("section", { class: "hero" }, [
      h("h1", { text: (S.name ? S.name + "s" : "Deine") + " Missionskarte" }),
      h("p", { html: r.icon + " Rang: <b>" + r.name + "</b>" + (n ? " · noch " + (n.xp - xp) + " XP bis " + n.icon + " " + n.name : " · Höchster Rang erreicht!") })
    ]));
    app.appendChild(h("div", { class: "progress", "aria-label": "Fortschritt" }, [h("i", { style: { width: Math.round(doneLv / 14 * 100) + "%" } })]));
    app.appendChild(h("p", { class: "center", style: { color: "rgba(255,255,255,.75)" }, text: doneLv + " von 14 Aufgaben geschafft" }));
    var g = h("div", { class: "mgrid" });
    D.missionen.forEach(function (m, mi) {
      var rec = empfehlung(mi);
      var lv = h("div", { class: "lv" });
      m.level.forEach(function (l, li) {
        var rr = S.lv[key(mi, li)];
        lv.appendChild(h("span", { class: "chip" + (rr ? " done" : ""), text: STUFEN_IC[li] + " " + STUFEN[li] + (rr ? " " + starStr(rr) : "") }));
      });
      var card = h("button", { class: "mcard", style: { "--m": m.farbe }, onclick: function () { go("mission", mi); } }, [
        h("span", { class: "badge" + (badge(mi) ? " on" : ""), title: "Abzeichen: mindestens 2 Stufen geschafft", text: "🏅" }),
        h("div", { class: "ic", text: m.icon }),
        h("div", { class: "th", text: "Mission " + (mi + 1) + " · " + m.thema }),
        h("h3", { text: m.titel }), lv,
        rec !== null && !S.lv[key(mi, rec)] ? h("div", { class: "lv" }, [h("span", { class: "chip rec", text: "💡 Empfehlung: Starte mit " + STUFEN[rec] })]) : null
      ]);
      g.appendChild(card);
    });
    var open = bossOpen();
    var bc = h("button", { class: "mcard boss" + (open ? "" : " locked"), onclick: function () {
      if (open) go("boss"); else toast("🔒 Schaffe in jeder Mission mindestens eine Stufe, dann öffnet sich die Bossrunde.");
    } }, [
      h("span", { class: "badge" + (S.lv.b1 && S.lv.b2 ? " on" : ""), text: "🏆" }),
      h("div", { class: "ic", text: open ? "🤖" : "🔒" }),
      h("div", { class: "th", text: "Bossrunde · Abschluss-Mix" }),
      h("h3", { text: "KorrekTOR 3000" }),
      h("div", { class: "lv" }, [
        h("span", { class: "chip" + (S.lv.b1 ? " done" : ""), text: "Fehlerjagd " + (S.lv.b1 ? starStr(S.lv.b1) : "") }),
        h("span", { class: "chip" + (S.lv.b2 ? " done" : ""), text: "Blitz-Mix " + (S.lv.b2 ? starStr(S.lv.b2) : "") })
      ])
    ]);
    g.appendChild(bc);
    g.appendChild(h("button", { class: "mcard final", onclick: function () { go("checkout"); } }, [
      h("div", { class: "ic", text: "🏁" }), h("div", { class: "th", text: "Zum Schluss (ca. 10 min vor Stundenende)" }),
      h("h3", { text: "Check-out & Missionsbericht" }),
      h("div", { class: "lv" }, [h("span", { class: "chip" + (S.checkout.done ? " done" : ""), text: S.checkout.done ? "erledigt ✓" : "Screenshot nicht vergessen" })])
    ]));
    app.appendChild(g);
    footer();
  }

  /* ---------- Mission ---------- */
  function vMission(mi) {
    var m = D.missionen[mi];
    document.documentElement.style.setProperty("--m", m.farbe);
    app.appendChild(h("button", { class: "back", onclick: function () { go("map"); }, text: "← Missionskarte" }));
    app.appendChild(h("div", { class: "mhead" }, [h("div", { class: "ic", text: m.icon }), h("div", {}, [
      h("div", { style: { opacity: .8 }, text: "Mission " + (mi + 1) + " · " + m.thema }), h("h1", { text: m.titel })])]));
    var rule = h("details", { class: "rule" }, [h("summary", { html: "📌 Regelkarte – lies sie zuerst!" }), h("div", { class: "body", html: m.regel })]);
    if (!levelsDone(mi)) rule.open = true;
    app.appendChild(rule);
    var tabs = h("div", { class: "tabs", role: "tablist" }), area = h("div");
    var start = empfehlung(mi); if (start === null) start = 0;
    for (var i = 0; i < 3; i++) if (!S.lv[key(mi, i)]) { if (i >= start || levelsDone(mi)) { start = i; break; } }
    if (levelsDone(mi) === 3) start = 0;
    function sel(li) {
      [].forEach.call(tabs.children, function (b, j) { b.className = j === li ? "on" : ""; b.setAttribute("aria-selected", j === li); });
      area.innerHTML = "";
      var lvl = m.level[li];
      area.appendChild(task(lvl, key(mi, li), {
        rule: m.regel, onWin: function () { refreshTabs(); },
        next: li < 2 ? function () { sel(li + 1); window.scrollTo({ top: rule.offsetTop, behavior: "smooth" }); } : null,
        nextLabel: li < 2 ? "Weiter zu " + STUFEN_IC[li + 1] + " " + STUFEN[li + 1] + " →" : null
      }));
    }
    function refreshTabs() {
      [].forEach.call(tabs.children, function (b, j) {
        var rr = S.lv[key(mi, j)];
        b.querySelector(".st").textContent = rr ? starStr(rr) : "+" + m.level[j].xp + " XP";
      });
    }
    m.level.forEach(function (l, li) {
      tabs.appendChild(h("button", { role: "tab", onclick: function () { sel(li); } }, [STUFEN_IC[li] + " " + STUFEN[li], h("span", { class: "st" })]));
    });
    refreshTabs();
    app.appendChild(tabs); app.appendChild(area);
    sel(start);
  }

  /* ---------- Aufgaben-Baustein ---------- */
  function task(t, k, o) {
    o = o || {};
    var wrap = h("div", { class: "task" + (o.solo ? " solo" : "") });
    wrap.appendChild(h("div", { class: "auftrag", text: t.auftrag }));
    var body = h("div"); wrap.appendChild(body);
    var fb = h("div"); wrap.appendChild(fb);
    var ctrl = h("div", { class: "row" }); wrap.appendChild(ctrl);
    var tipps = h("div", { class: "tipps" }); wrap.appendChild(tipps);
    var win = h("div"); wrap.appendChild(win);

    function showWin(rec, gained) {
      var p = h("div", { class: "win" }, [
        h("div", { class: "stars", text: rec.sol ? "👀" : "⭐".repeat(rec.stars) + "☆".repeat(3 - rec.stars) }),
        h("p", { html: rec.sol ? "Lösung angesehen – vergleiche genau und versuche es später noch einmal ohne Hilfe! " + (gained ? "+" + gained + " XP" : "")
          : "<b>Stark!</b> " + (gained > 0 ? "+" + gained + " XP" : "(Deine bisher beste Wertung bleibt gespeichert.)") }),
        h("div", { class: "row", style: { justifyContent: "center" } }, [
          o.next ? h("button", { class: "btn green", onclick: o.next, text: o.nextLabel }) : null,
          h("button", { class: "btn sec", onclick: function () { go(o.backTo || "map"); }, text: "Zur Missionskarte" })
        ])
      ]);
      win.innerHTML = ""; win.appendChild(p);
      if (!rec.sol) confetti();
      o.onWin && o.onWin();
    }

    // Tipps
    var tipIdx = 0;
    var tipBtn = h("button", { class: "btn sec", text: "💡 Tipp 1" });
    tipBtn.addEventListener("click", function () {
      if (tipIdx < t.tipps.length) { tipps.appendChild(h("div", { class: "tipp", html: "💡 " + t.tipps[tipIdx] })); tipIdx++; }
      tipBtn.textContent = "💡 Tipp " + (tipIdx + 1);
      if (tipIdx >= t.tipps.length) tipBtn.remove();
    });
    var ruleBtn = o.rule ? h("button", { class: "btn sec", onclick: function () { modal("📌 Regelkarte", h("div", { html: o.rule })); }, text: "📌 Regel" }) : null;

    if (t.typ === "mc") {
      var res = t.fragen.map(function () { return { first: null, done: false }; });
      t.fragen.forEach(function (q, qi) {
        var box = h("div", { class: "q" }), os = h("div", { class: "opts" }), why = h("div", { class: "why" });
        box.appendChild(h("div", { class: "qt", text: (qi + 1) + ". " + q.q }));
        q.opts.forEach(function (op, oi) {
          var b = h("button", { class: "opt", text: op });
          b.addEventListener("click", function () {
            if (res[qi].done) return;
            if (res[qi].first === null) res[qi].first = oi === q.a;
            if (oi === q.a) {
              b.classList.add("ok"); res[qi].done = true; box.classList.add("solved");
              [].forEach.call(os.children, function (x) { x.disabled = true; });
              why.style.color = ""; why.innerHTML = "✅ " + q.why; check();
            } else {
              b.classList.add("bad"); b.disabled = true;
              why.style.color = "#8c1d1d"; why.textContent = "❌ Noch nicht. Lies die Regel und versuche es noch einmal.";
            }
          });
          os.appendChild(b);
        });
        box.appendChild(os); box.appendChild(why); body.appendChild(box);
      });
      var mcInfo = h("div", { class: "fb info", text: "Tippe bei jeder Frage auf die richtige Antwort. Zählt: dein erster Versuch." });
      fb.appendChild(mcInfo);
      ctrl.appendChild(tipBtn); if (ruleBtn) ctrl.appendChild(ruleBtn);
      function check() {
        if (!res.every(function (r) { return r.done; })) return;
        var good = res.filter(function (r) { return r.first; }).length, ratio = good / res.length;
        var stars = ratio === 1 ? 3 : ratio >= .6 ? 2 : 1;
        var rec = { xp: Math.max(5, Math.round(t.xp * ratio)), stars: stars, sol: false };
        mcInfo.className = "fb ok-box"; mcInfo.textContent = good + " von " + res.length + " beim ersten Versuch richtig.";
        showWin(rec, award(k, rec));
      }
      return wrap;
    }

    /* Text-Aufgabe */
    var toks = RSParse(t.text, t.komma), attempts = 0, solved = false;
    var p = h("p", { class: "ttext" });
    toks.forEach(function (tk) {
      if (tk.kind === "word") { p.appendChild(document.createTextNode(tk.text)); }
      else {
        if (tk.pre) p.appendChild(document.createTextNode(tk.pre));
        if (tk.kind === "gap") {
          tk.cur = tk.init;
          tk.el = h("button", { class: "gap" + (o.versteckt ? " hidden" : ""), "aria-label": "Lücke: tippen zum Wechseln" });
          tk.el.addEventListener("click", function () { if (solved) return; tk.cur = (tk.cur + 1) % tk.opts.length; paint(tk); clearMarks(); });
        } else {
          tk.cur = tk.init;
          tk.el = h("button", { class: "cap" + (o.versteckt ? " hidden" : ""), "aria-label": "Wort: tippen für groß/klein" });
          tk.el.addEventListener("click", function () { if (solved) return; tk.cur = !tk.cur; paint(tk); clearMarks(); });
        }
        paint(tk); p.appendChild(tk.el);
        if (tk.post) p.appendChild(document.createTextNode(tk.post));
      }
      if (tk.slot) {
        tk.slot.on = tk.slot.init;
        tk.slot.el = h("button", { class: "slot" + (tk.slot.on ? " on" : ""), "aria-label": "Komma setzen oder entfernen" });
        tk.slot.el.addEventListener("click", function () { if (solved) return; tk.slot.on = !tk.slot.on; tk.slot.el.classList.toggle("on", tk.slot.on); clearMarks(); });
        p.appendChild(tk.slot.el);
      }
      p.appendChild(document.createTextNode(" "));
    });
    body.appendChild(p);
    function paint(tk) {
      if (tk.kind === "gap") {
        tk.el.textContent = tk.cur < 0 ? tk.opts.join("/") + "?" : tk.opts[tk.cur];
        tk.el.classList.toggle("empty", tk.cur < 0);
      } else {
        tk.el.textContent = tk.cur ? RSParse.cap(tk.base) : tk.base;
        if (!o.versteckt) tk.el.classList.toggle("changed", tk.cur !== tk.init);
      }
    }
    function clearMarks() { p.querySelectorAll(".ok,.bad").forEach(function (e) { e.classList.remove("ok", "bad"); }); fb.innerHTML = ""; }

    var checkBtn = h("button", { class: "btn green", text: "✔ Prüfen" });
    var solBtn = h("button", { class: "btn sec", text: "👀 Lösung zeigen" });
    var resetBtn = h("button", { class: "btn sec", text: "↺ Nochmal von vorn" });
    ctrl.appendChild(checkBtn); ctrl.appendChild(tipBtn); if (ruleBtn) ctrl.appendChild(ruleBtn);

    checkBtn.addEventListener("click", function () {
      attempts++;
      var wrongWord = 0, wrongGap = 0, missing = 0, extra = 0;
      toks.forEach(function (tk) {
        // Im Boss (versteckt) werden nur selbst geänderte Stellen markiert, sonst nur Zählung
        if (tk.kind === "gap") { var okg = tk.cur === tk.a; if (!okg) wrongGap++; if (!o.versteckt || tk.cur !== tk.init) mark(tk.el, okg); }
        if (tk.kind === "cap") { var okc = tk.cur === tk.want; if (!okc) wrongWord++; if (!o.versteckt || tk.cur !== tk.init) mark(tk.el, okc); }
        if (tk.slot) {
          var s = tk.slot, show = !o.versteckt || s.on !== s.init;
          if (s.on && s.want === "no") { extra++; if (show) s.el.classList.add("bad"); }
          else if (s.on) { if (show) s.el.classList.add("ok"); }
          else if (s.want === "req") missing++;
        }
      });
      var errs = wrongWord + wrongGap + missing + extra;
      fb.innerHTML = "";
      if (!errs) {
        solved = true;
        var stars = attempts === 1 ? 3 : attempts === 2 ? 2 : 1;
        var rec = { xp: Math.round(t.xp * [1, .7, .4][Math.min(attempts, 3) - 1]), stars: stars, sol: false };
        fb.appendChild(h("div", { class: "fb ok-box", text: "🎉 Alles richtig" + (attempts === 1 ? " – beim ersten Versuch!" : "!") }));
        ctrl.innerHTML = ""; ctrl.appendChild(resetBtn);
        showWin(rec, award(k, rec));
        return;
      }
      var parts = [];
      if (wrongGap) parts.push(wrongGap + (wrongGap === 1 ? " Lücke ist" : " Lücken sind") + " falsch");
      if (wrongWord) parts.push(wrongWord + (wrongWord === 1 ? " Wort ist" : " Wörter sind") + " falsch geschrieben (groß/klein)");
      if (missing) parts.push(missing + (missing === 1 ? " Komma fehlt" : " Kommas fehlen"));
      if (extra) parts.push(extra + (extra === 1 ? " Komma ist" : " Kommas sind") + " zu viel" + (o.versteckt ? "" : " (rot markiert)"));
      fb.appendChild(h("div", { class: "fb bad-box", html: "Noch nicht ganz: " + parts.join(", ") + ". " +
        (o.versteckt ? "Markiert sind nur die Stellen, die du geändert hast (grün = richtig, rot = falsch)." : "Rot = falsch, grün = richtig.") + " Verbessere und prüfe noch einmal." }));
      if (attempts >= 2 && !solBtn.parentNode) ctrl.appendChild(solBtn);
    });
    function mark(el, ok) { el.classList.add(ok ? "ok" : "bad"); }

    solBtn.addEventListener("click", function () {
      solved = true; clearMarks();
      toks.forEach(function (tk) {
        if (tk.kind === "gap") { tk.cur = tk.a; paint(tk); tk.el.classList.add("ok"); }
        if (tk.kind === "cap") { tk.cur = tk.want; paint(tk); if (tk.cur !== tk.init || !o.versteckt) tk.el.classList.add("ok"); }
        if (tk.slot) {
          if (tk.slot.want === "req" && !tk.slot.on) { tk.slot.el.classList.add("sol"); }
          if (tk.slot.want === "no" && tk.slot.on) { tk.slot.on = false; tk.slot.el.classList.remove("on"); }
        }
      });
      fb.appendChild(h("div", { class: "fb info", html: "Grün hinterlegt = richtige Lösung. Vergleiche Stelle für Stelle mit deinen Versuchen. Übertrage dir die Regel, die dir Probleme gemacht hat." }));
      ctrl.innerHTML = ""; ctrl.appendChild(resetBtn);
      var rec = { xp: 5, stars: 0, sol: true };
      showWin(rec, award(k, rec));
    });
    resetBtn.addEventListener("click", function () {
      var parent = wrap.parentNode, nw = task(t, k, o); parent.replaceChild(nw, wrap);
    });
    return wrap;
  }

  /* ---------- Boss ---------- */
  function vBoss() {
    var B = D.boss;
    app.appendChild(h("button", { class: "back", onclick: function () { go("map"); }, text: "← Missionskarte" }));
    app.appendChild(h("div", { class: "mhead" }, [h("div", { class: "ic", text: B.icon }), h("h1", { text: B.titel })]));
    app.appendChild(h("div", { class: "card" }, [
      h("div", { class: "row" }, [h("div", { style: { fontSize: "2.4rem" }, text: "🤖💬" }),
        h("p", { style: { flex: 1, margin: 0 }, html: B.intro })]),
      h("p", { class: "small muted", style: { marginBottom: 0 }, text: "Achtung: Hier ist nichts markiert – genau wie bei echten Texten. Tippst du auf ein Wort, das sich nicht ändern lässt, ist dort auch kein Fehler." })
    ]));
    app.appendChild(h("h2", { class: "white", text: "Teil 1 · Fehlerjagd (+" + B.teil1.xp + " XP)" }));
    app.appendChild(task(B.teil1, "b1", { solo: true, versteckt: true, backTo: "map",
      next: function () { document.getElementById("teil2").scrollIntoView({ behavior: "smooth" }); }, nextLabel: "Weiter zu Teil 2 ↓" }));
    app.appendChild(h("h2", { class: "white", id: "teil2", text: "Teil 2 · Blitz-Mix (+" + B.teil2.xp + " XP)" }));
    app.appendChild(task(B.teil2, "b2", { solo: true, backTo: "map",
      next: function () { go("checkout"); }, nextLabel: "Zum Check-out 🏁" }));
  }

  /* ---------- Check-out ---------- */
  function vCheckout() {
    app.appendChild(h("section", { class: "hero" }, [h("div", { class: "big", text: "🏁" }), h("h1", { text: "Check-out" }),
      h("p", { text: "Wie sicher fühlst du dich jetzt? Vergleiche mit deinem Check-in." })]));
    var btn = h("button", { class: "btn", text: "Missionsbericht anzeigen 📜" });
    function ready() { btn.disabled = !(S.checkout.self.every(Boolean) && (S.checkout.text.trim().length > 3)); }
    app.appendChild(h("div", { class: "card" }, [h("h2", { text: "1 · Meine Einschätzung jetzt" }), selfGrid(S.checkout.self, ready),
      h("p", { class: "small muted", html: "Beim Check-in: " + D.missionen.map(function (m, i) { return m.icon + " " + (FACES[S.checkin.self[i] - 1] || "–"); }).join(" &nbsp; ") })]));
    var starters = ["Bei der nächsten Arbeit achte ich besonders auf …", "Am meisten geholfen hat mir …", "Schwierig finde ich noch …, deshalb …", "Mein Trick für das/dass ist …", "Mein Trick für Kommas ist …"];
    var sel = h("select", { "aria-label": "Satzanfang wählen" }, starters.map(function (s) { return h("option", { value: s, text: s }); }));
    if (S.checkout.starter) sel.value = S.checkout.starter;
    var ta = h("textarea", { rows: "3", placeholder: "Schreibe deinen Satz zu Ende …" }); ta.value = S.checkout.text;
    sel.addEventListener("change", function () { S.checkout.starter = sel.value; save(); });
    ta.addEventListener("input", function () { S.checkout.text = ta.value; save(); ready(); });
    app.appendChild(h("div", { class: "card" }, [h("h2", { text: "2 · Das nehme ich mit" }),
      h("label", { class: "lbl", text: "Wähle einen Satzanfang:" }), sel,
      h("label", { class: "lbl", text: "Schreibe weiter (achte auf Kommas und Rechtschreibung 😉):" }), ta]));
    btn.addEventListener("click", function () { S.checkout.starter = sel.value; S.checkout.done = true; save(); go("report"); });
    app.appendChild(h("div", { class: "center" }, [btn])); ready();
  }

  /* ---------- Missionsbericht ---------- */
  function vReport() {
    var xp = totalXP(), r = rang(xp), now = new Date();
    var badges = D.missionen.filter(function (m, mi) { return badge(mi); }).length;
    var tbl = "<table class='rt'><tr><th>Mission</th><th class='c'>🟢</th><th class='c'>🟡</th><th class='c'>🔴</th><th class='c'>🏅</th><th class='c'>Gefühl vorher → nachher</th></tr>";
    D.missionen.forEach(function (m, mi) {
      tbl += "<tr><td>" + m.icon + " " + m.titel + "</td>" + [0, 1, 2].map(function (li) { return "<td class='c'>" + starStr(S.lv[key(mi, li)]) + "</td>"; }).join("") +
        "<td class='c'>" + (badge(mi) ? "🏅" : "–") + "</td><td class='c'>" + (FACES[S.checkin.self[mi] - 1] || "–") + " → " + (FACES[S.checkout.self[mi] - 1] || "–") + "</td></tr>";
    });
    tbl += "<tr><td>🤖 Bossrunde</td><td class='c' colspan='3'>Fehlerjagd " + starStr(S.lv.b1) + " · Blitz-Mix " + starStr(S.lv.b2) + "</td><td class='c'>" + (S.lv.b1 && S.lv.b2 ? "🏆" : "–") + "</td><td></td></tr></table>";
    var starter = (S.checkout.starter || "").replace(/…$/, "").replace(/…/, "").trim();
    app.appendChild(h("div", { class: "report mt" }, [
      h("div", { class: "muted small", text: "Deutsch · Klasse 7 · Rechtschreib-Mission" }),
      h("h1", { text: "📜 Missionsbericht" }),
      h("div", { class: "who", text: (S.name || "Ohne Namen") }),
      h("div", { class: "muted", text: now.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr" + (S.start ? " · Arbeitszeit: " + Math.round((Date.now() - S.start) / 60000) + " min" : "") }),
      h("div", { class: "kpis", html: "<div><b>" + xp + "</b>von " + maxXP() + " XP</div><div><b>" + r.icon + "</b>" + r.name + "</div><div><b>" + badges + " / 4</b>Abzeichen 🏅</div><div><b>" + Object.keys(S.lv).length + " / 14</b>Aufgaben</div>" }),
      h("div", { html: tbl }),
      h("h3", { class: "mt", text: "Das nehme ich mit" }),
      h("p", { html: "<i>" + esc(S.checkout.starter || "") + "</i><br><b>" + esc(S.checkout.text) + "</b>" }),
      h("p", { class: "small muted", text: "⭐⭐⭐ erster Versuch · ⭐⭐ zweiter · ⭐ später · 👀 Lösung angesehen" })
    ]));
    app.appendChild(h("div", { class: "shot", html: "📸 <b>Jetzt Screenshot machen!</b> iPad mit Home-Taste: Home-Taste + obere Taste gleichzeitig drücken. iPad ohne Home-Taste: obere Taste + Lauter-Taste gleichzeitig drücken. Dann den Screenshot so abgeben, wie deine Lehrkraft es sagt." }));
    app.appendChild(h("div", { class: "row mt", style: { justifyContent: "center" } }, [
      h("button", { class: "btn ghost", onclick: function () { go("map"); }, text: "← Weiter üben" })]));
    confetti();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  go(S.start ? (S.checkin.done ? "map" : "checkin") : "start");
})();
