(function () {
  var html = document.documentElement;
  var toggle = document.getElementById('langToggle');
  var label = document.getElementById('langLabel');
  var i18n = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));

  i18n.forEach(function (el) {
    if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.textContent);
  });

  var L = {
    ar: {
      net: 'الصافي', withWaste: 'مع الهالك', kg: 'كجم', bricks: 'طوبة', litre: 'لتر',
      m3: 'م³', before: 'قبل الهالك', each: 'العدد', vol: 'حجم المونة'
    },
    en: {
      net: 'Net', withWaste: 'With waste', kg: 'kg', bricks: 'bricks', litre: 'L',
      m3: 'm³', before: 'Before waste', each: 'Count', vol: 'Mortar volume'
    }
  };
  function t() { return L[html.getAttribute('lang') === 'en' ? 'en' : 'ar']; }

  function apply(lang) {
    var ar = lang === 'ar';
    html.setAttribute('lang', lang);
    html.setAttribute('dir', ar ? 'rtl' : 'ltr');
    i18n.forEach(function (el) {
      var text = el.getAttribute(ar ? 'data-ar' : 'data-en');
      if (text !== null) el.textContent = text;
    });
    var title = document.querySelector('title');
    if (title) document.title = title.getAttribute(ar ? 'data-ar' : 'data-en');
    label.textContent = ar ? 'EN' : 'AR';
    try { localStorage.setItem('lang', lang); } catch (e) {}
    recalcAll();
  }

  var param = null;
  try { param = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (param === 'en' || param === 'ar') apply(param);
  else if (saved === 'en') apply('en');

  toggle.addEventListener('click', function () {
    apply(html.getAttribute('lang') === 'ar' ? 'en' : 'ar');
  });

  /* ---------- calculators ---------- */
  function num(id) { var el = document.getElementById(id); return el ? parseFloat(el.value) : NaN; }
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    return n.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 3 : d });
  }
  function out(id, htmlStr) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = htmlStr;
  }
  function bad(id) { out(id, '—'); }

  function concrete() {
    var a = num('cLen'), b = num('cWid'), c = num('cThk'), w = num('cWaste');
    if (!(a > 0 && b > 0 && c > 0) || !(w >= 0)) return bad('outConcrete');
    var base = a * b * c, s = t();
    out('outConcrete', s.net + ' <b>' + fmt(base) + '</b> ' + s.m3 + '<br>' + s.withWaste + ' <b>' + fmt(base * (1 + w / 100)) + '</b> ' + s.m3);
  }
  function steel() {
    var d = num('sDia'), len = num('sLen'), w = num('sWaste');
    if (!(d > 0 && len > 0) || !(w >= 0)) return bad('outSteel');
    var kg = (d * d / 162) * len, s = t();
    out('outSteel', '<b>' + fmt(kg, 2) + '</b> ' + s.kg + '<br>' + s.withWaste + ' <b>' + fmt(kg * (1 + w / 100), 2) + '</b> ' + s.kg);
  }
  function bricks() {
    var a = num('bArea'), rate = num('bType'), w = num('bWaste');
    if (!(a > 0) || !(rate > 0) || !(w >= 0)) return bad('outBricks');
    var n = Math.ceil(a * rate), s = t();
    out('outBricks', s.each + ' <b>' + fmt(n, 0) + '</b> ' + s.bricks + '<br>' + s.withWaste + ' <b>' + fmt(Math.ceil(n * (1 + w / 100)), 0) + '</b> ' + s.bricks);
  }
  function plaster() {
    var a = num('pArea'), th = num('pThk'), w = num('pWaste');
    if (!(a > 0 && th > 0) || !(w >= 0)) return bad('outPlaster');
    var v = a * th / 1000, s = t();
    out('outPlaster', s.vol + ' <b>' + fmt(v) + '</b> ' + s.m3 + '<br>' + s.withWaste + ' <b>' + fmt(v * (1 + w / 100)) + '</b> ' + s.m3);
  }
  function paint() {
    var a = num('kArea'), cov = num('kCov'), coats = num('kCoats'), w = num('kWaste');
    if (!(a > 0 && cov > 0 && coats > 0) || !(w >= 0)) return bad('outPaint');
    var litres = a / cov * coats, s = t();
    out('outPaint', '<b>' + fmt(litres * (1 + w / 100), 2) + '</b> ' + s.litre + '<br>' + s.before + ' <b>' + fmt(litres, 2) + '</b> ' + s.litre);
  }
  function units() {
    var v = num('uVal');
    var from = document.getElementById('uFrom'), to = document.getElementById('uTo');
    if (!isFinite(v) || !from || !to) return bad('outUnits');
    var r = v * parseFloat(from.value) / parseFloat(to.value);
    out('outUnits', '<b>' + fmt(r, 6) + '</b> ' + to.options[to.selectedIndex].text);
  }
  function recalcAll() { concrete(); steel(); bricks(); plaster(); paint(); units(); }

  Array.prototype.forEach.call(document.querySelectorAll('.calc-btn'), function (btn) {
    btn.addEventListener('click', function () {
      var map = { concrete: concrete, steel: steel, bricks: bricks, plaster: plaster, paint: paint, units: units };
      var fn = map[btn.getAttribute('data-calc')];
      if (fn) fn();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.calc-fields input, .calc-fields select'), function (el) {
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { recalcAll(); } });
  });
  recalcAll();

  var printBtn = document.getElementById('printCv');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ---------- reveal ---------- */
  var targets = document.querySelectorAll('.section-head, .about-grid, .edu-card, .skills-grid, .work-card, .calc-card, .cv-card, .contact-in');
  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (t) { t.classList.add('in'); });
    return;
  }
  Array.prototype.forEach.call(targets, function (t) { t.classList.add('reveal'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  Array.prototype.forEach.call(targets, function (t) { io.observe(t); });
  setTimeout(function () {
    Array.prototype.forEach.call(targets, function (t) { t.classList.add('in'); });
  }, 1500);
})();
