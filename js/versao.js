/* Mostra a versão do jogo (contador data-v na página: 1 = v1.1, 9 = v1.9, 10 = v2.0, 11 = v2.1...) num cantinho discreto. */
(function () {
  var s = document.currentScript; if (!s || !s.dataset.v) return;
  var e = document.createElement('div'); var n = parseInt(s.dataset.v, 10); e.textContent = 'v' + (Math.floor(n / 10) + 1) + '.' + (n % 10);
  e.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:2147483000;font:600 10px/1 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.35);padding:2px 5px;border-radius:6px;opacity:.55;pointer-events:none';
  (document.body || document.documentElement).appendChild(e);
})();
