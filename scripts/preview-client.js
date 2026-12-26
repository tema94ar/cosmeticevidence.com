/* Vanilla behaviour for the static preview (in Next.js the React components handle this). */
(function () {
  var h = document.querySelector('.header'), b = document.querySelector('.header__burger');
  if (h && b) {
    b.addEventListener('click', function () { var o = h.classList.toggle('header--open'); b.setAttribute('aria-expanded', o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { h.classList.remove('header--open'); b.setAttribute('aria-expanded', 'false'); } });
  }
  document.querySelectorAll('[data-explorer]').forEach(function (root) {
    var state = {}, input = root.querySelector('[data-search]');
    var items = root.querySelectorAll('[data-item]'), count = root.querySelector('[data-count]'), empty = root.querySelector('[data-empty]');
    var labels = (count.getAttribute('data-labels') || '|').split('|');
    var controls = root.querySelectorAll('[data-filter]');
    controls.forEach(function (c) { state[c.getAttribute('data-filter')] = 'all'; });
    function apply() {
      var q = input ? (input.value || '').trim().toLowerCase() : '', n = 0;
      items.forEach(function (it) {
        var ok = Object.keys(state).every(function (k) {
          return state[k] === 'all' || (' ' + (it.getAttribute('data-f-' + k) || '') + ' ').indexOf(' ' + state[k] + ' ') > -1;
        }) && (!q || it.getAttribute('data-text').indexOf(q) > -1);
        it.hidden = !ok; if (ok) n++;
      });
      count.textContent = n + ' ' + (n === 1 ? labels[0] : labels[1]);
      empty.hidden = n > 0;
      var any = !!q || Object.keys(state).some(function (k) { return state[k] !== 'all'; });
      var clr = root.querySelector('[data-clear]'); if (clr) clr.hidden = !any;
      controls.forEach(function (c) { if (c.tagName === 'SELECT') { if (c.value !== 'all') c.setAttribute('data-selected', 'true'); else c.removeAttribute('data-selected'); } });
    }
    function setValue(name, value) {
      state[name] = value;
      controls.forEach(function (c) {
        if (c.getAttribute('data-filter') !== name) return;
        if (c.tagName === 'SELECT') c.value = value;
        else c.querySelectorAll('[data-value]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-value') === value ? 'true' : 'false'); });
      });
      apply();
    }
    controls.forEach(function (c) {
      var name = c.getAttribute('data-filter');
      if (c.tagName === 'SELECT') c.addEventListener('change', function () { setValue(name, c.value); });
      else c.querySelectorAll('[data-value]').forEach(function (b) { b.addEventListener('click', function () { setValue(name, b.getAttribute('data-value')); }); });
    });
    if (input) input.addEventListener('input', apply);
    var clrBtn = root.querySelector('[data-clear]');
    if (clrBtn) clrBtn.addEventListener('click', function () { if (input) input.value = ''; Object.keys(state).forEach(function (k) { setValue(k, 'all'); }); });
    var hash = decodeURIComponent(location.hash.slice(1));
    Object.keys(state).forEach(function (k) {
      if (hash.indexOf(k + '-') === 0) {
        var v = hash.slice(k.length + 1), sel = root.querySelector('select[data-filter="' + k + '"]');
        if (!sel || sel.querySelector('option[value="' + v + '"]')) setValue(k, v);
      }
    });
  });
  document.querySelectorAll('form:not([data-enquiry])').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      f.querySelectorAll('[required]').forEach(function (el) {
        var v = (el.value || '').trim(), ok = el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : !!v;
        el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
      });
      var st = f.querySelector('[data-form-status]') || f.querySelector('.newsletter__note');
      if (bad) { bad.focus(); if (st) st.textContent = 'Please check the highlighted fields.'; return; }
      if (st) st.textContent = 'Thank you — this is a preview, nothing was sent.';
      f.reset();
    });
  });

  /* responsive details: collapsed on mobile */
  if (matchMedia('(max-width: 900px)').matches) document.querySelectorAll('details[data-desktop-open]').forEach(function (d) { d.open = false; });

  /* TOC scroll-spy */
  var toc = document.querySelector('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    var links = toc.querySelectorAll('a[href^="#"]');
    var mark = function (id) { links.forEach(function (a) { if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); };
    if (links[0]) mark(links[0].getAttribute('href').slice(1));
    var io = new IntersectionObserver(function (es) {
      var v = es.filter(function (e) { return e.isIntersecting; }).sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      if (v[0]) mark(v[0].target.id);
    }, { rootMargin: '-110px 0px -60% 0px' });
    links.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) io.observe(el); a.addEventListener('click', function () { mark(a.getAttribute('href').slice(1)); }); });
  }

  /* placement map link opens the disclosure */
  document.querySelectorAll('[data-open-details]').forEach(function (a) {
    a.addEventListener('click', function () { var d = document.getElementById(a.getAttribute('data-open-details')); if (d) d.open = true; });
  });

  /* FOR PARTNERS: format cards -> enquiry; topic radios -> continue */
  var form = document.querySelector('form[data-enquiry]');
  if (form) {
    var interest = form.querySelector('select[name="interest"]'), disc = form.querySelector('select[name="discipline"]');
    var discField = form.querySelector('[data-discipline-field]');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var go = function (id, sel) { var el = document.getElementById(id); if (!el) return; el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); var t = sel ? el.querySelector(sel) : el; setTimeout(function () { if (t) t.focus({ preventScroll: true }); }, reduce ? 0 : 450); };
    var sync = function () {
      var topic = interest.value === 'Topic Advertising';
      discField.hidden = !topic; disc.required = topic;
      [interest, disc].forEach(function (s) { if (s.value) s.setAttribute('data-selected', 'true'); else s.removeAttribute('data-selected'); });
    };
    interest.addEventListener('change', sync); disc.addEventListener('change', sync);
    document.querySelectorAll('[data-interest]').forEach(function (b) {
      b.addEventListener('click', function () {
        interest.value = b.getAttribute('data-interest'); sync();
        if (b.getAttribute('data-target') === 'topic-advertising') go('topic-advertising', 'input[type="radio"]'); else go('enquiry', 'select[name="interest"]');
      });
    });
    var radios = document.querySelectorAll('[data-topic-radio]'), cont = document.querySelector('[data-topic-continue]'), status = document.querySelector('[data-topic-status]');
    radios.forEach(function (r) { r.addEventListener('change', function () { cont.disabled = false; status.textContent = 'Selected: ' + r.value + '.'; disc.value = r.value; sync(); }); });
    if (cont) cont.addEventListener('click', function () { interest.value = 'Topic Advertising'; sync(); go('enquiry', 'input[name="name"]'); });
    disc.addEventListener('change', function () { radios.forEach(function (r) { r.checked = r.value === disc.value; }); if (disc.value) { cont.disabled = false; status.textContent = 'Selected: ' + disc.value + '.'; } });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); sync();
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (el) {
        var v = (el.value || '').trim(), ok = el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : !!v;
        el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el;
      });
      var st = form.querySelector('[data-form-status]');
      if (bad) { bad.focus(); st.textContent = 'Please check the highlighted fields.'; return; }
      st.textContent = 'Thank you — this is a preview, nothing was sent.';
    });
  }
})();
