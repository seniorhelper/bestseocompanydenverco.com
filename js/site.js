/* Small site-wide helpers: badge fallback and the phone action bar. */
(function () {
  "use strict";
  /* the BBB seal comes from another host: if it does not load, show a plain text link instead */
  document.querySelectorAll('img[src*="seals/blue-seal"]').forEach(function (i) {
    function swap() { if (!i.parentNode) { return; } var b = document.createElement("span"); b.className = "bbb-txt"; b.textContent = "Read our BBB profile"; i.parentNode.replaceChild(b, i); }
    if (i.complete && !i.naturalWidth && i.loading !== "lazy") { swap(); } else { i.addEventListener("error", swap); }
  });
  var bar = document.querySelector(".pbar"); if (!bar || !("IntersectionObserver" in window)) { return; }
  /* stay out of the way while a main button, a form or the footer is on screen */
  var on = [], io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var k = on.indexOf(e.target); if (e.isIntersecting && k < 0) { on.push(e.target); } if (!e.isIntersecting && k > -1) { on.splice(k, 1); } });
    var show = !on.length; bar.classList.toggle("on", show); if (show) { bar.removeAttribute("inert"); } else { bar.setAttribute("inert", ""); }
  });
  document.querySelectorAll(".xr, main > .intro, form[data-lead], .sc-total, .next, .ftr, .zw-foot").forEach(function (n) { io.observe(n); });
})();
