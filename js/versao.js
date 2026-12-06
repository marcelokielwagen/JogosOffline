/* Mostra a versão do jogo (número escrito na própria página: data-v) num cantinho discreto. */
(function () {
  var s = document.currentScript; if (!s || !s.dataset.v) return;
  var e = document.createElement('div'); e.textContent = 'v' + s.dataset.v;
  e.style.cssText = 'position:fixed;left:6px;bottom:4px;z-index:2147483000;font:600 10px/1 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.35);padding:2px 5px;border-radius:6px;opacity:.55;pointer-events:none';
  (document.body || document.documentElement).appendChild(e);
})();
