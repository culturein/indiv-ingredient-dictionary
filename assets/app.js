(function () {
  'use strict';
  var table = document.getElementById('items-table');
  if (!table) return;
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr[data-year]'));
  var search = document.getElementById('q');
  var countEl = document.getElementById('result-count');
  var emptyRow = document.getElementById('empty-row');
  var funcChips = Array.prototype.slice.call(document.querySelectorAll('[data-filter-func]'));
  var yearChips = Array.prototype.slice.call(document.querySelectorAll('[data-filter-year]'));
  var statusChips = Array.prototype.slice.call(document.querySelectorAll('[data-filter-status]'));
  var resetBtn = document.getElementById('reset-filters');
  var banner = document.getElementById('company-filter');
  var bannerName = document.getElementById('company-filter-name');
  var bannerClear = document.getElementById('company-filter-clear');
  var params = new URLSearchParams(window.location.search);
  var state = { year: '', func: '', company: '', status: '' };

  function norm(s) { return (s || '').toLowerCase().replace(/[^0-9a-z가-힣]/g, ''); }
  function setPressed(list, activeEl) {
    list.forEach(function (el) { el.setAttribute('aria-pressed', el === activeEl ? 'true' : 'false'); el.classList.toggle('is-active', el === activeEl); });
  }
  function findChip(list, val) { for (var i = 0; i < list.length; i++) { var el = list[i]; var attr = el.hasAttribute('data-filter-func') ? 'data-filter-func' : (el.hasAttribute('data-filter-year') ? 'data-filter-year' : 'data-filter-status'); if (el.getAttribute(attr) === val) return el; } return null; }
  function syncUrl() {
    var p = new URLSearchParams();
    var q = (search && search.value || '').trim();
    if (q) p.set('q', q);
    if (state.year) p.set('year', state.year);
    if (state.func) p.set('func', state.func);
    if (state.status) p.set('status', state.status);
    if (state.company) p.set('company', state.company);
    var qs = p.toString();
    try { history.replaceState(null, '', qs ? ('?' + qs) : window.location.pathname); } catch (e) {}
  }
  function apply() {
    var q = (search && search.value || '').trim().toLowerCase();
    var nq = norm(q);
    var shown = 0;
    rows.forEach(function (tr) {
      var ok = true;
      if (state.year && tr.getAttribute('data-year') !== state.year) ok = false;
      if (ok && state.func) {
        if (state.func === '__none__') { ok = (tr.getAttribute('data-func') || '') === ''; }
        else { ok = (' ' + (tr.getAttribute('data-func') || '') + ' ').indexOf(' ' + state.func + ' ') !== -1; }
      }
      if (ok && state.company && (tr.getAttribute('data-company') || '') !== state.company) ok = false;
      if (ok && state.status && (tr.getAttribute('data-status') || '') !== state.status) ok = false;
      if (ok && q) {
        var t = tr.getAttribute('data-text') || '';
        var n = tr.getAttribute('data-norm') || '';
        ok = t.indexOf(q) !== -1 || (nq && n.indexOf(nq) !== -1);
      }
      tr.hidden = !ok;
      if (ok) shown++;
    });
    if (countEl) countEl.textContent = shown.toLocaleString('ko-KR');
    if (emptyRow) emptyRow.hidden = shown !== 0;
  }
  function init() {
    var y = params.get('year') || '';
    var f = params.get('func') || '';
    var c = params.get('company') || '';
    var s = params.get('status') || '';
    var q = params.get('q') || '';
    if (search && q) search.value = q;
    state.year = y;
    state.func = f;
    state.company = c;
    state.status = s;
    var yc = findChip(yearChips, y);
    if (yc) { setPressed(yearChips, yc); } else if (y) { state.year = ''; setPressed(yearChips, findChip(yearChips, '')); }
    var fc = findChip(funcChips, f);
    if (fc) { setPressed(funcChips, fc); } else if (f) { state.func = ''; setPressed(funcChips, findChip(funcChips, '')); }
    if (banner && c) { banner.hidden = false; if (bannerName) bannerName.textContent = c; }
    var sc = findChip(statusChips, s);
    if (sc) { setPressed(statusChips, sc); } else if (s) { state.status = ''; setPressed(statusChips, findChip(statusChips, '')); }
    apply();
  }
  funcChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.func = chip.getAttribute('data-filter-func') || '';
      setPressed(funcChips, chip); apply(); syncUrl();
    });
  });
  yearChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.year = chip.getAttribute('data-filter-year') || '';
      setPressed(yearChips, chip); apply(); syncUrl();
    });
  });
  statusChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.status = chip.getAttribute('data-filter-status') || '';
      setPressed(statusChips, chip); apply(); syncUrl();
    });
  });
  if (search) search.addEventListener('input', function () { apply(); syncUrl(); });
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (search) search.value = '';
    state = { year: '', func: '', company: '', status: '' };
    setPressed(yearChips, findChip(yearChips, ''));
    setPressed(funcChips, findChip(funcChips, ''));
    setPressed(statusChips, findChip(statusChips, ''));
    if (banner) banner.hidden = true;
    apply(); syncUrl();
  });
  if (bannerClear) bannerClear.addEventListener('click', function () {
    state.company = ''; if (banner) banner.hidden = true; apply(); syncUrl();
  });
  init();
})();
