/* RTC 全站共用腳本：雙語切換（跨頁記憶）+ 頁籤 */
(function () {
  var KEY = 'rtc-lang';

  function apply(lang) {
    document.documentElement.lang = (lang === 'en') ? 'en' : 'zh-Hant';
    document.querySelectorAll('[data-zh]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (v !== null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-ph-zh]').forEach(function (el) {
      var v = el.getAttribute('data-ph-' + lang);
      if (v !== null) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === lang);
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  window.setLang = function (lang) { apply(lang); };

  document.addEventListener('DOMContentLoaded', function () {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'en') apply('en');

    /* 頁籤 */
    document.querySelectorAll('.tabs').forEach(function (tabs) {
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || !b.dataset.pane) return;
        tabs.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        document.querySelectorAll('.tabpane').forEach(function (p) {
          p.hidden = (p.id !== b.dataset.pane);
        });
      });
    });

    /* 產品篩選（分類頁） */
    var pf = document.querySelector('[data-pfilter]');
    if (pf) {
      var cards = Array.prototype.slice.call(document.querySelectorAll('[data-pcard]'));
      var fields = Array.prototype.slice.call(pf.querySelectorAll('[data-fkey]'));
      var q = pf.querySelector('[data-fsearch]');
      var cnt = document.querySelector('[data-pcount]');
      var empty = document.querySelector('[data-pempty]');
      var applyFilter = function () {
        var shown = 0;
        var term = (q && q.value ? q.value : '').trim().toLowerCase();
        cards.forEach(function (c) {
          var ok = true;
          fields.forEach(function (f) {
            if (f.value && c.getAttribute('data-' + f.getAttribute('data-fkey')) !== f.value) ok = false;
          });
          if (ok && term && (c.getAttribute('data-q') || '').indexOf(term) < 0) ok = false;
          c.style.display = ok ? '' : 'none';
          if (ok) shown++;
        });
        if (cnt) cnt.textContent = shown;
        if (empty) empty.hidden = shown > 0;
      };
      pf.addEventListener('input', applyFilter);
      pf.addEventListener('change', applyFilter);
    }

    /* 圖片放大 */
    var lb = document.getElementById('rtclb');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'rtclb';
      lb.className = 'lb';
      lb.innerHTML = '<span>&times;</span><img alt="">';
      document.body.appendChild(lb);
      lb.addEventListener('click', function () { lb.classList.remove('on'); document.body.classList.remove('lbopen'); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { lb.classList.remove('on'); document.body.classList.remove('lbopen'); }
      });
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-zoom]');
      if (!t) return;
      var img = lb.querySelector('img');
      img.src = t.getAttribute('src') || t.getAttribute('data-zoom');
      lb.classList.add('on');
      document.body.classList.add('lbopen');
    });
  });
})();
