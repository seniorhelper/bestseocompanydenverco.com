/* Proposal decoder: runs in the browser. Nothing typed here is saved or sent. */
(function () {
  'use strict';
  var form = document.getElementById('dc-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var items = [].slice.call(form.querySelectorAll('.dc-item:not(.basic)'));
  var basics = [].slice.call(form.querySelectorAll('.dc-item.basic'));
  var LEVEL = { stop: 'Stop and check', ask: 'Ask first', fine: 'Normal lines' };
  var box = function (el) { return el.querySelector('input'); };
  var txt = function (el, sel) { return el.querySelector(sel).textContent.trim(); };

  function num(id) {
    var v = parseFloat($(id).value.replace(/[$,\s]/g, ''));
    return isFinite(v) && v > 0 ? v : 0;
  }
  function money(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, ','); }

  /* Same rates as the agency row on the pricing benchmarks page: $150 to $225. */
  function rate() {
    var fee = num('dc-fee'), hrs = num('dc-hrs');
    if (!fee) return '';
    if (!hrs) return 'The fee is ' + money(fee) + ' a month. Ask how many hours that buys, then divide.';
    var r = fee / hrs, s = money(fee) + ' for ' + hrs + ' hours is about ' + money(r) + ' an hour. ';
    if (r > 225) return s + 'That is above the $150 to $225 agency range we have observed. Ask who does the work.';
    if (r < 150) return s + 'That is below the $150 to $225 agency range we have observed. It may be good value. Ask who does the work and who reviews it.';
    return s + 'That is inside the $150 to $225 agency range we have observed.';
  }

  function result() {
    var on = items.filter(function (i) { return box(i).checked; });
    return {
      n: on.length,
      groups: ['stop', 'ask', 'fine'].map(function (l) {
        return { level: l, title: LEVEL[l], list: on.filter(function (i) { return i.getAttribute('data-level') === l; }) };
      }).filter(function (g) { return g.list.length; }),
      missing: basics.filter(function (b) { return !box(b).checked; }).map(function (b) { return txt(b, '.nm'); }),
      rate: rate()
    };
  }

  function add(to, tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    to.appendChild(e); return e;
  }

  function draw(to, r, full) {
    to.textContent = '';
    if (!r.n && !r.rate) { add(to, 'p', 'Tick a line item above to start your list.'); return; }
    if (r.rate) { add(to, 'h3', 'The price'); add(to, 'p', r.rate); }
    r.groups.forEach(function (g) {
      add(to, 'h3', g.title + ' (' + g.list.length + ')');
      var ul = add(to, 'ul');
      g.list.forEach(function (i) {
        var li = add(ul, 'li');
        add(li, 'strong', txt(i, '.nm') + '. ');
        li.appendChild(document.createTextNode(full ? txt(i, '.m') + ' Ask: ' + txt(i, '.q') + ' ' + txt(i, '.f') : txt(i, '.q')));
      });
    });
    if (r.n && r.missing.length) {
      add(to, 'h3', 'Not in writing yet');
      add(to, 'p', 'You have not ticked these. Ask for each one before you sign.');
      var m = add(to, 'ul');
      r.missing.forEach(function (x) { add(m, 'li', x); });
    } else if (r.n) { add(to, 'p', 'All seven basics are in writing. Good.'); }
  }

  function asText() {
    var r = result(), out = ['SEO proposal questions (bestseocompanydenverco.com/seo-proposal-decoder/)', ''];
    if (r.rate) out.push(r.rate, '');
    r.groups.forEach(function (g) {
      out.push(g.title.toUpperCase());
      g.list.forEach(function (i) { out.push('- ' + txt(i, '.nm') + ': ' + txt(i, '.q')); });
      out.push('');
    });
    if (r.n && r.missing.length) { out.push('NOT IN WRITING YET'); r.missing.forEach(function (x) { out.push('- ' + x); }); }
    return out.join('\n').trim();
  }

  function update() {
    items.concat(basics).forEach(function (i) { i.classList.toggle('on', box(i).checked); });
    var r = result();
    draw($('dc-out'), r, false);
    var p = $('dc-print'); draw(p, r, true);
    var h = document.createElement('h2'); h.textContent = 'Questions about my SEO proposal'; p.insertBefore(h, p.firstChild);
    add(p, 'p', 'Made with bestseocompanydenverco.com/seo-proposal-decoder/. That guide is published by Eye To Ad Media, an SEO agency.');
  }

  function empty() {
    var r = result();
    if (r.n || r.rate) return false;
    $('dc-msg').textContent = 'Tick at least one line item first.'; return true;
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('dc-fee').addEventListener('input', update);
  $('dc-hrs').addEventListener('input', update);

  $('dc-find').addEventListener('click', function () {
    var text = $('dc-paste').value, found = 0;
    if (!text.trim()) { $('dc-note').textContent = 'Paste some text first, or tick the items below by hand.'; $('dc-paste').focus(); return; }
    items.forEach(function (i) {
      if (new RegExp(i.getAttribute('data-find'), 'i').test(text)) { box(i).checked = true; found++; }
    });
    /* A price like "$2,400 a month" fills the fee box when it is empty. */
    var fee = text.match(/\$\s?([\d,]+(?:\.\d\d)?)\s*(?:\/|per|a|each)?\s*(?:mo\b|month)/i);
    if (fee && !$('dc-fee').value) $('dc-fee').value = fee[1];
    update();
    $('dc-note').textContent = found ? 'Ticked ' + found + (found === 1 ? ' likely item' : ' likely items') + '. Check them against your proposal, then see your question list below the items.' : 'No common phrases found. Tick the items below by hand.';
  });
  $('dc-clear').addEventListener('click', function () {
    form.reset(); ['dc-paste', 'dc-fee', 'dc-hrs'].forEach(function (id) { $(id).value = ''; });
    $('dc-note').textContent = 'Cleared.'; $('dc-msg').textContent = ''; update();
  });
  $('dc-copy').addEventListener('click', function () {
    if (empty()) return;
    var t = asText();
    function fail() { $('dc-msg').textContent = 'Your browser blocked copying. Use Print, or select the list and copy it.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { $('dc-msg').textContent = 'Copied.'; }, fail);
    } else { fail(); }
  });
  $('dc-toform').addEventListener('click', function () {
    if (empty()) return;
    var a = $('pf-text'), scope = $('dc-paste').value.trim();
    a.value = ((scope ? scope + '\n\n' : '') + asText()).slice(0, 8000);
    $('dc-msg').textContent = 'Added to the form. Nothing is sent until you press the button there.';
    a.focus();
  });
  /* Marks carried over from the X-ray on the home page: /seo-proposal-decoder/#has=guarantee,term */
  var h = /^#has=([a-z,-]{1,80})$/.exec(location.hash);
  if (h) {
    var ids = h[1].split(','), n = 0;
    items.concat(basics).forEach(function (i) { if (ids.indexOf(i.getAttribute('data-id')) > -1) { box(i).checked = true; n++; } });
    var price = ids.indexOf('price') > -1;
    $('dc-note').textContent = (n ? 'Ticked ' + n + (n === 1 ? ' item' : ' items') + ' from the X-ray. ' : '') + (price ? 'Add the monthly fee below and we will show what to ask about the price. ' : '') + 'Now paste the scope or tick anything else you see.';
    var tools = $('dc-tools'); if (tools) requestAnimationFrame(function () { tools.scrollIntoView(); });
  }
  update();
})();
