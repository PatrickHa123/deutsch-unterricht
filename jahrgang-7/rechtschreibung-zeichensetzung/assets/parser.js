/* Zerlegt die Aufgaben-Texte (Markup siehe daten.js) in Tokens. */
window.RSParse = function (text, komma) {
  var raw = text.trim().split(/\s+/);
  var toks = [];
  var commaMarks = { ",": ["req", false], "(,)": ["opt", false], ",+": ["req", true], "#": ["no", true] };
  raw.forEach(function (r) {
    if (commaMarks[r]) {
      var last = toks[toks.length - 1];
      last.mark = commaMarks[r];
      return;
    }
    var m = r.match(/^([^\[{]*)(\[[^\]]+\]|\{[^}]+\})(.*)$/);
    if (!m) { toks.push({ kind: "word", pre: "", text: r, post: "" }); return; }
    var pre = m[1], core = m[2], post = m[3];
    if (core[0] === "[") {
      var g = core.slice(1, -1).match(/^(.*):(\d+)(?:>(\d+))?$/);
      toks.push({ kind: "gap", pre: pre, post: post, opts: g[1].split("|"), a: +g[2],
                  init: g[3] === undefined ? -1 : +g[3] });
    } else {
      var c = core.slice(1, -1), initCap = false, want = false;
      if (c[0] === "^") { initCap = true; c = c.slice(1); }
      if (c[c.length - 1] === "*") { want = true; c = c.slice(0, -1); }
      toks.push({ kind: "cap", pre: pre, post: post, base: c.toLowerCase(), want: want, init: initCap });
    }
  });
  // Kommaplätze bestimmen
  toks.forEach(function (t, i) {
    var next = toks[i + 1];
    var endText = (t.kind === "word" ? t.text : t.post);
    var canSlot = komma && next && !/[.!?:;,“”–]$/.test(endText) && !/^[„“"–]/.test(next.kind === "word" ? next.text : next.pre || "x");
    if (t.mark) { t.slot = { want: t.mark[0], init: t.mark[1] }; }
    else if (canSlot) { t.slot = { want: "no", init: false }; }
  });
  return toks;
};
RSParse.cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1); };
/* Lösungstext erzeugen (für Lehrerversion) */
RSParse.loesung = function (text, komma) {
  var toks = RSParse(text, komma), out = [];
  toks.forEach(function (t) {
    var w;
    if (t.kind === "word") w = t.text;
    else if (t.kind === "gap") w = t.pre + "<b>" + t.opts[t.a] + "</b>" + t.post;
    else w = t.pre + (t.want ? "<b>" + RSParse.cap(t.base) + "</b>" : "<u>" + t.base + "</u>") + t.post;
    if (t.slot && t.slot.want === "req") w += "<b class='k'>,</b>";
    if (t.slot && t.slot.want === "opt") w += "<b class='k opt'>(,)</b>";
    out.push(w);
  });
  return out.join(" ");
};
