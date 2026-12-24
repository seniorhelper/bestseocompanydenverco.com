/* bestseocompanydenverco.com: email assembled at runtime (keeps it away from scrapers)
   and every form marked data-lead sent through our lead server with honeypot + timing check. */
(function () {
  'use strict';
  var AT = String.fromCharCode(64);

  /* email shown to people, never present in the HTML source */
  var spans = document.querySelectorAll('.eml-t[data-u][data-d]');
  for (var i = 0; i < spans.length; i++) {
    var s = spans[i], m = s.getAttribute('data-u') + AT + s.getAttribute('data-d');
    var a = document.createElement('a');
    a.href = 'mai' + 'lto:' + m;
    a.textContent = m;
    s.textContent = '';
    s.appendChild(a);
  }

  /* copy buttons: data-copy holds the id of the text to copy */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var src = document.getElementById(b.getAttribute('data-copy'));
      if (!src) return;
      function done(t) { b.textContent = t; setTimeout(function () { b.textContent = label; }, 1800); }
      function pick() {
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        done('Selected. Press copy.');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(src.textContent).then(function () { done('Copied'); }, pick);
      } else { pick(); }
    });
  });

  document.querySelectorAll('form[data-lead]').forEach(wire);

  function wire(form) {
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('[type="submit"]');
    var t0 = Date.now(), touched = false, busy = false;
    ['pointerdown', 'keydown', 'touchstart', 'focusin'].forEach(function (ev) {
      form.addEventListener(ev, function () { touched = true; }, { passive: true });
    });
    function say(t, kind) {
      if (!status) return;
      status.hidden = false; status.textContent = t;
      status.className = 'form-status' + (kind ? ' ' + kind : '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var hp = form.querySelector('[name="_honey"]');
      if (hp && hp.value) { form.reset(); say('Thanks, your message was sent.', 'ok'); return; }
      if (!touched || Date.now() - t0 < 3500) { say('One moment, then press the button again.'); return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var fd = new FormData(form);
      fd.delete('_honey');
      fd.delete('_next');
      fd.set('page', location.pathname);
      var agree = form.querySelector('[name="consent"]');
      if (agree && agree.checked) {
        fd.set('consent_text', agree.closest('label').querySelector('span').textContent.replace(/\s*Privacy\s*$/, '').replace(/\s+/g, ' ').trim());
        fd.set('consent_at', new Date().toISOString());
      }
      busy = true;
      if (btn) btn.disabled = true;
      var old = form.querySelector('.lead-rescue'); if (old) old.remove();
      say('Sending...');

      fetch('https://clients.eyetoad.com/lead/send.php', { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j || {} }; });
        })
        .then(function (x) {
          if (x.ok && (String(x.j.success) === 'true' || x.j.ok === true)) {
            form.reset();
            say('Thanks, your message was sent. Eye To Ad Media will reply by email.', 'ok');
          } else {
            say('We could not confirm that went through. Your text is still here. Try again or call 1-800-481-8638.', 'bad');
          }
        })
        .catch(function () { say('That did not send. Your text is still here. Try again or call 1-800-481-8638.', 'bad'); })
        .then(function () { busy = false; if (btn) btn.disabled = false; });
    });
  }
})();
