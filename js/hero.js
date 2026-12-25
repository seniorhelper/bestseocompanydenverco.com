/* Proposal X-ray: four pre-rendered layers (belt, case, scanner cabinet, X-ray of the same case) put
   together live. The X-ray render shares the case's camera, so it lines up wherever the scanner is. */
(function () {
  "use strict";
  var hero = document.querySelector(".xr"), scene = hero && hero.querySelector(".xr-scene"), cv = hero && hero.querySelector("canvas"); if (!cv || !cv.getContext) { return; }
  var zone = hero.querySelector(".xr-hit"), g = cv.getContext("2d"), read = hero.querySelector(".xr-read"), knob = hero.querySelector(".xr-knob"), mine = hero.querySelector(".xr-mine"), cta = hero.querySelector("[data-xr-cta]");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var YA = 17 * Math.PI / 180, PI = 12 * Math.PI / 180, c = Math.cos(YA), s = Math.sin(YA), cp = Math.cos(PI), sp = Math.sin(PI);
  function U(x, y) { return x * c - y * s; }
  function V(x, y, z) { return x * s * sp + y * c * sp + (z - 0.42) * cp; }
  var IT = [
    { at: -0.34, x: -0.405, z: 0.262, w: 0.31, h: 0.44, ask: 1, id: "guarantee", t: "A promise of #1", d: "No one can guarantee a ranking. Ask what the work is." },
    { at: -0.17, x: -0.175, z: 0.40, w: 0.23, h: 0.37, ask: 0, id: "b-measure", t: "Calls and leads in the report", d: "This belongs in there. Ask to see a sample." },
    { at: 0.06, x: 0.075, z: 0.335, w: 0.37, h: 0.52, ask: 1, id: "term", t: "A 12-month lock", d: "Ask for a 30-day exit after the first term." },
    { at: 0.25, x: 0.345, z: 0.50, w: 0.31, h: 0.23, ask: 1, id: "price", t: "A price with no breakdown", d: "Ask what hours or deliverables it buys." },
    { at: 0.36, x: 0.425, z: 0.225, w: 0.24, h: 0.32, ask: 0, id: "b-own", t: "Accounts in your name", d: "This belongs in there from day one." }
  ];
  var im = {}, need = ["belt", "case", "scan", "xray"], got = 0, k = 0, ox = 0, oy = 0, W = 0, H = 0, dpr = 1;
  var A = { belt: [-3.6, 0, 6.4, 1.15], "case": [-0.72, 0.56, 1.44, 1.12], scan: [-0.60, 0.86, 1.16, 1.78] }; /* left, top, width, height in scene units */
  var caseX = -0.45, scX = 0, to = 0, mode = "ride", last = 0, seen = true, raf = 0, hx = 0, hy = 0, drag = null, cur = -1, beam = 0, has = [], ready = false;

  function size() {
    var r = hero.getBoundingClientRect(), q = scene.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(1.75, window.devicePixelRatio || 1); k = q.width / 5.6; ox = q.left - r.left + 2.8 * k; oy = q.top - r.top + 0.9 * k; var z = zone.getBoundingClientRect(); hx = z.left - r.left; hy = z.top - r.top;
    var w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function X(u) { return ox + u * k; }
  function Y(v) { return oy - v * k; }
  function P(x, y, z) { return [X(U(x, y)), Y(V(x, y, z))]; }
  function put(name, box, dx) { var a = A[box]; g.drawImage(im[name], X(a[0] + dx * c), Y(a[1] + dx * s * sp), a[2] * k, a[3] * k); }
  function path(pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) { g.lineTo(p[0], p[1]); } else { g.moveTo(p[0], p[1]); } }); g.closePath(); }
  function screen() { /* the glass, with rounded corners, on the front of the cabinet */
    var y = -0.221, x0 = scX - 0.330, x1 = scX + 0.330, z0 = 0.025, z1 = 0.925, r = 0.028, a = P(x0, y, z0), b = P(x1, y, z0), d = P(x1, y, z1), e = P(x0, y, z1), R = r * k;
    g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.arcTo(b[0], b[1], d[0], d[1], R); g.arcTo(d[0], d[1], e[0], e[1], R); g.arcTo(e[0], e[1], a[0], a[1], R); g.arcTo(a[0], a[1], b[0], b[1], R); g.closePath();
    return [a, b, d, e];
  }
  function near() { var q = scX - caseX, n = 0, i; for (i = 1; i < 5; i++) { if (Math.abs(IT[i].at - q) < Math.abs(IT[n].at - q)) { n = i; } } return n; }
  function draw() {
    if (!ready || !k) { return; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = "high";
    put("belt", "belt", 0);
    var i, x, a, b;
    /* cleats on the rubber travel with the case */
    for (i = -18; i < 18; i++) {
      x = ((caseX + i * 0.21) + 3.78) % 7.56; if (x < 0) { x += 7.56; } x -= 3.78;
      a = P(x, -0.232, 0); b = P(x, 0.27, 0); g.lineWidth = Math.max(1, 0.010 * k); g.strokeStyle = "rgba(0,0,0,.42)"; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.lineWidth = Math.max(0.7, 0.004 * k); g.strokeStyle = "rgba(255,255,255,.13)"; g.beginPath(); g.moveTo(a[0] - 0.007 * k, a[1]); g.lineTo(b[0] - 0.007 * k, b[1]); g.stroke();
    }
    put("case", "case", caseX);
    /* soft shade the cabinet drops on the belt */
    var m0 = P(scX - 0.42, 0, 0); a = g.createLinearGradient(m0[0] - 0.22 * k, 0, m0[0], 0); a.addColorStop(0, "rgba(0,0,0,0)"); a.addColorStop(1, "rgba(0,0,0,.5)");
    g.fillStyle = a; path([P(scX - 0.62, -0.235, 0), P(scX - 0.40, -0.235, 0), P(scX - 0.40, 0.27, 0), P(scX - 0.62, 0.27, 0)]); g.fill();
    put("scan", "scan", scX);
    /* the part of the case still outside the mouth sits in front of the cabinet */
    var xe = scX - 0.405;
    if (caseX - 0.62 < xe) {
      g.save(); path([[-9, -9], P(xe, 0.115, 1.6), P(xe, 0.115, 0.70), P(xe, -0.115, 0.70), P(xe, -0.125, -0.006), P(xe - 0.14, -0.125, -0.006), P(xe - 0.14, -0.125, -0.5), [-9, H + 9]]); g.clip(); put("case", "case", caseX); g.restore();
    }
    /* what the machine sees */
    g.save(); var q = screen(); g.clip();
    a = g.createLinearGradient(0, q[3][1], 0, q[0][1]); a.addColorStop(0, "#fdfefc"); a.addColorStop(1, "#eef5f2"); g.fillStyle = a; g.fillRect(q[0][0] - 9, q[3][1] - 40, q[1][0] - q[0][0] + 18, q[0][1] - q[3][1] + 80);
    g.globalCompositeOperation = "multiply"; put("xray", "case", caseX);
    g.globalCompositeOperation = "source-over";
    var bx = q[0][0] + (q[1][0] - q[0][0]) * beam, bw = 0.16 * k; a = g.createLinearGradient(bx - bw, 0, bx, 0); a.addColorStop(0, "rgba(20,190,170,0)"); a.addColorStop(1, "rgba(20,190,170,.30)"); g.fillStyle = a; g.fillRect(bx - bw, q[3][1] - 40, bw, q[0][1] - q[3][1] + 80); g.fillStyle = "rgba(0,140,130,.75)"; g.fillRect(bx, q[3][1] - 40, Math.max(1, 0.004 * k), q[0][1] - q[3][1] + 80);
    var n = IT[cur < 0 ? near() : cur], p = P(caseX + n.x, 0, n.z), w = n.w * k * 0.5, h = n.h * k * 0.5, L = Math.min(w, h) * 0.42, col = n.ask ? "#d3261b" : "#0b7a3c";
    g.strokeStyle = col; g.lineWidth = Math.max(2, 0.0095 * k); g.beginPath();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (o) { var cx = p[0] + o[0] * w, cy = p[1] + o[1] * h; g.moveTo(cx - o[0] * L, cy); g.lineTo(cx, cy); g.lineTo(cx, cy - o[1] * L); }); g.stroke();
    /* glass: a soft window reflection and a shaded edge */
    a = g.createLinearGradient(q[3][0], q[3][1], q[3][0] + 0.5 * k, q[3][1] + 0.42 * k); a.addColorStop(0, "rgba(255,255,255,.55)"); a.addColorStop(0.55, "rgba(255,255,255,.10)"); a.addColorStop(0.56, "rgba(255,255,255,0)"); g.fillStyle = a; g.fillRect(q[3][0], q[3][1] - 40, 0.7 * k, 0.6 * k);
    g.restore(); screen(); g.lineWidth = Math.max(1.5, 0.008 * k); g.strokeStyle = "rgba(6,20,22,.55)"; g.stroke();
    knob.style.transform = "translate(" + (X(U(scX, -0.22)) - hx).toFixed(1) + "px," + (Y(V(scX, -0.22, 0.03)) - hy).toFixed(1) + "px)";
  }
  function show() {
    var n = near(); if (n === cur) { return; } cur = n; var i = IT[n];
    read.classList.toggle("good", !i.ask); read.querySelector(".k").textContent = i.ask ? "Ask" : "Good";
    read.querySelector("b").textContent = i.t; read.querySelector(".d").textContent = i.d;
    mark(); knob.setAttribute("aria-valuenow", n + 1); knob.setAttribute("aria-valuetext", (i.ask ? "Ask about: " : "Good sign: ") + i.t);
  }
  function mark() { var on = has.indexOf(IT[cur < 0 ? near() : cur].id) > -1; mine.setAttribute("aria-pressed", on ? "true" : "false"); mine.textContent = on ? "Added" : "In mine"; }
  function lim(v) { return Math.max(caseX - 0.37, Math.min(caseX + 0.39, v)); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 2.4); }
  var TOUR = [2, 0, 1, 2, 3, 4, 2];
  function frame(t) {
    raf = 0; if (!ready || !seen || document.hidden) { return; }
    var dt = Math.min(50, Math.max(1, t - last)); last = t;
    if (caseX < 0) { ride += dt / 1000; caseX = -0.45 * (1 - ease(ride / 2.3)); if (ride >= 2.3) { caseX = 0; if (mode === "ride") { mode = "tour"; tour = 0; } } }
    if (mode === "tour") { tour += dt / 1000; var st = Math.floor(tour / 2.1); if (st >= TOUR.length) { mode = "rest"; } else { to = IT[TOUR[st]].at; } }
    scX += (lim(to) - scX) * (1 - Math.exp(-dt / (drag ? 45 : mode === "hand" ? 120 : 330)));
    if (mode === "ride") { scX = 0; }
    beam = (beam + dt / 3600) % 1;
    show(); draw(); raf = requestAnimationFrame(frame);
  }
  var ride = 0, tour = 0;
  function go() { if (!raf && ready && !calm) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function hand(v) { mode = "hand"; to = lim(v); if (calm) { scX = to; show(); draw(); } else { go(); } hero.classList.add("used"); }
  function sx(e) { var r = hero.getBoundingClientRect(); return (e.clientX - r.left - ox) / k / c; }
  function start() {
    ready = true; size(); knob.hidden = false; hero.classList.add("live");
    if (calm) { caseX = 0; scX = to = IT[2].at; mode = "hand"; beam = 0.8; show(); draw(); return; }
    show(); draw(); go();
  }
  zone.addEventListener("pointerdown", function (e) { if (!ready) { return; } var v = sx(e); drag = { d: Math.abs(v - scX) < 0.44 ? scX - v : 0, x: v, y: e.clientY }; hand(v + drag.d); try { zone.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } });
  zone.addEventListener("pointermove", function (e) { if (drag) { hand(sx(e) + drag.d); } });
  ["pointerup", "pointercancel"].forEach(function (n) { zone.addEventListener(n, function () { drag = null; }); });
  knob.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) { return; } e.preventDefault(); hand(caseX + IT[Math.max(0, Math.min(4, near() + d))].at); });
  mine.addEventListener("click", function () {
    var id = IT[cur < 0 ? near() : cur].id, n = has.indexOf(id); if (n > -1) { has.splice(n, 1); } else { has.push(id); } if (mode !== "hand") { hand(scX); }
    mark(); cta.href = "/seo-proposal-decoder/" + (has.length ? "#has=" + has.join(",") : ""); cta.querySelector("i").textContent = has.length ? " (" + has.length + ")" : "";
  });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } }, { threshold: 0.02 }).observe(hero); }
  document.addEventListener("visibilitychange", go);
  if ("ResizeObserver" in window) { new ResizeObserver(function () { if (ready) { size(); draw(); } }).observe(hero); } else { addEventListener("resize", function () { if (ready) { size(); draw(); } }); }
  function load() { need.forEach(function (n) { var i = new Image(); i.decoding = "async"; i.onload = function () { im[n] = i; if (++got === need.length) { start(); } }; i.src = "/images/hero/" + n + ".webp"; }); }
  requestAnimationFrame(function () { setTimeout(load, 0); });
})();
