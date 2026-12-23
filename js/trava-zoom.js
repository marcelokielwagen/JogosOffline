// Trava o zoom do toque duplo e da pinça (o jogo ficava preso com a tela ampliada). Vale para todos os jogos.
// Camadas: 1) página sem zoom; 2) CSS sem gesto de toque duplo; 3) o 2º toque rápido não chega ao navegador, mas o botão
// tocado continua funcionando; 4) se mesmo assim ampliar, tenta voltar sozinho ao tamanho normal.
(function () {
  if (window.__travaZoom) return; window.__travaZoom = true;
  var d = document, TXT = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  var meta = d.querySelector('meta[name="viewport"]');
  if (!meta) { meta = d.createElement('meta'); meta.name = 'viewport'; d.head.appendChild(meta); }
  meta.setAttribute('content', TXT);
  var css = d.createElement('style');
  css.textContent = ':where(html,body){touch-action:manipulation;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}:where(input,textarea,[contenteditable]){-webkit-user-select:text;user-select:text}';
  d.head.insertBefore(css, d.head.firstChild);
  var campo = function (e) { return !!(e && e.closest && e.closest('input,textarea,select,[contenteditable]')); };
  var barra = function (e) { if (e.cancelable) e.preventDefault(); };
  d.addEventListener('dblclick', function (e) { if (!campo(e.target)) barra(e); }, { passive: false });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { d.addEventListener(n, barra, { passive: false }); });
  addEventListener('touchmove', function (e) { if (e.touches.length > 1) barra(e); }, { passive: false });
  var ini = null, ult = 0;
  addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0]; ini = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, id: t.identifier, morto: e.defaultPrevented } : null;
  }, { passive: true });
  addEventListener('touchend', function (e) {
    var agora = Date.now(), rapido = agora - ult < 380; ult = agora;
    if (!rapido || campo(e.target) || e.defaultPrevented || !e.cancelable) return;
    e.preventDefault();
    // o navegador não vai mais gerar o clique deste toque: gera aqui, se foi um toque parado
    var t = e.changedTouches[0], a = ini; ini = null;
    if (!a || a.morto || a.id !== t.identifier || e.touches.length || Math.hypot(t.clientX - a.x, t.clientY - a.y) > 12) return;
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY }));
  }, { passive: false });
  var vv = window.visualViewport, espera = 0;
  if (vv) vv.addEventListener('resize', function () {
    if (vv.scale <= 1.01) return; clearTimeout(espera);
    espera = setTimeout(function () { if (vv.scale <= 1.01 || campo(d.activeElement)) return; meta.setAttribute('content', TXT + ', minimum-scale=1.0'); setTimeout(function () { meta.setAttribute('content', TXT); scrollTo(0, 0); }, 60); }, 120);
  });
})();
