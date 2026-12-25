/* Home page scorecard: tap 0 to 5 under each point. Shares its storage with /scorecard/, so scores carry over.
   Nothing is sent. The button only copies the low scores into the form for the visitor to review. */
(function () {
  "use strict";
  var KEYS = ["ownership", "reporting", "gbp", "ai", "technical", "content", "contract", "pricing", "proof", "communication"];
  var STORE = "bscd-scorecard-v1", li = [].slice.call(document.querySelectorAll(".points > li")), out = document.getElementById("hs"); if (li.length !== 10 || !out) { return; }
  var st = null; try { st = JSON.parse(localStorage.getItem(STORE)); } catch (e) { /* run in memory */ }
  if (!st || !Array.isArray(st.slots) || st.slots.length !== 3) { st = { active: 0, slots: [0, 1, 2].map(function () { return { name: "", date: "", scores: {}, notes: {} }; }) }; }
  if (!(st.active >= 0 && st.active < 3)) { st.active = 0; }
  var slot = st.slots[st.active] || (st.slots[st.active] = {}); if (!slot.scores || typeof slot.scores !== "object") { slot.scores = {}; }
  var S = slot.scores;
  function ok(v) { return typeof v === "number" && v >= 0 && v <= 5 && v % 1 === 0; }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { /* fine */ } }
  var names = li.map(function (l) { return l.querySelector("h3").textContent.trim(); });
  function sum() {
    var n = 0, t = 0; KEYS.forEach(function (k) { if (ok(S[k])) { n++; t += S[k]; } });
    var zero = S.ownership === 0 || S.contract === 0;
    out.querySelector(".hs-n").textContent = t;
    out.querySelector(".hs-bar i").style.clipPath = "inset(0 " + (100 - t * 2) + "% 0 0)";
    out.querySelector(".hs-t").textContent = !n ? "Tap a score under any point above. It adds up here." : n < 10 ? n + " of 10 scored. " + (10 - n) + " to go." : zero ? "A zero on ownership or contract terms rules this one out, whatever the total." : t >= 40 ? "Strong candidate. Negotiate terms and start with the shortest commitment." : t >= 30 ? "Workable with conditions. Put the low scores in the contract." : t >= 20 ? "Risky. Proceed only month-to-month." : "Walk away.";
    out.querySelector(".hs-go").disabled = !n;
  }
  li.forEach(function (l, i) {
    var k = KEYS[i], f = document.createElement("fieldset"), h = "<legend>Your score</legend>", v; f.className = "hs-row";
    for (v = 0; v < 6; v++) { h += '<label><input type="radio" name="hs-' + k + '" value="' + v + '"' + (S[k] === v ? " checked" : "") + "><span>" + v + "</span></label>"; }
    f.innerHTML = h; f.querySelector("legend").textContent = "Your score: " + names[i]; l.appendChild(f);
    f.addEventListener("change", function (e) { S[k] = +e.target.value; save(); sum(); });
  });
  out.hidden = false; sum();
  out.querySelector(".hs-go").addEventListener("click", function () {
    var a = document.getElementById("pf-text"), t = 0, rows = KEYS.map(function (k, i) { if (!ok(S[k])) { return null; } t += S[k]; return { s: S[k], n: names[i] }; }).filter(Boolean);
    var low = rows.filter(function (r) { return r.s <= 2; }), txt = "My scorecard so far: " + t + " out of " + rows.length * 5 + " (" + rows.length + " of 10 points scored).\n" + (low.length ? "Low scores:\n" + low.map(function (r) { return "- " + r.n + ": " + r.s; }).join("\n") : "No low scores.") + "\n\nThe scope and price they quoted:\n";
    var keep = a.value.replace(/^My scorecard so far:[\s\S]*?The scope and price they quoted:\n/, ""); a.value = (txt + keep).slice(0, 8000);
    a.focus({ preventScroll: true }); a.setSelectionRange(a.value.length, a.value.length); document.getElementById("proposal-form").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
})();
