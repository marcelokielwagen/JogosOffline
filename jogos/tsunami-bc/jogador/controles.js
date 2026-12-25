// Entrada: toque (manche à esquerda, olhar à direita), mouse e teclado. Trava o zoom do navegador.
// Botão que funciona junto com outros dedos na tela: o navegador só gera `click` para um dedo sozinho, então o toque é tratado aqui.
// aoSoltar: age ao levantar o dedo dentro do botão (som, recomeço, links); sem isso, age na hora. Mouse, teclado e leitor de tela seguem pelo `click`.
export function botao(b, f, aoSoltar) {
  let id = null, calado = 0; const larga = () => { id = null; b.classList.remove('press'); };
  b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || id !== null) return; id = e.pointerId; b.classList.add('press'); calado = performance.now() + 700; if (!aoSoltar) f(); });
  b.addEventListener('pointerup', e => { if (e.pointerId !== id) return; larga(); calado = performance.now() + 700; if (!aoSoltar) return; const r = b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) f(); });
  for (const ev of ['pointercancel', 'lostpointercapture']) b.addEventListener(ev, e => { if (e.pointerId === id) larga(); });
  b.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });   // sem o clique atrasado, que cairia no botão que aparecer embaixo do dedo
  if (b.tagName === 'BUTTON') b.onclick = e => { if (e.detail && performance.now() < calado) return; f(); };
}
export function criarControles(tela, manche) {
  const C = { x: 0, y: 0, correr: false, dx: 0, dy: 0, andando: false, toque: false, acao: () => {}, tecla: () => {} }, tec = {}, pino = manche.firstElementChild; let mv = null, ol = null; const fimMv = () => { mv = null; C.x = C.y = C.forte = 0; pino.style.left = pino.style.top = ''; manche.classList.remove('on'); };
  const naoEntrada = e => !(e.target instanceof Element && e.target.closest('input,textarea'));
  for (const ev of ['dblclick', 'gesturestart', 'gesturechange', 'contextmenu', 'selectstart']) document.addEventListener(ev, e => { if (naoEntrada(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', e => { if (naoEntrada(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchend', e => { if (naoEntrada(e) && !e.target.closest('a,button')) e.preventDefault(); }, { passive: false }); // sem isto o iPhone dá zoom no toque duplo
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  tela.addEventListener('pointerdown', e => { C.toque = e.pointerType !== 'mouse'; if (e.isPrimary) { fimMv(); ol = null; } try { tela.setPointerCapture(e.pointerId); } catch {} if (C.toque && C.andando && !mv && e.clientX < innerWidth * .5) { mv = { id: e.pointerId, x: e.clientX, y: e.clientY }; manche.style.left = e.clientX + 'px'; manche.style.top = e.clientY + 'px'; manche.classList.add('on'); } else if (!ol) ol = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  tela.addEventListener('pointermove', e => { if (mv && e.pointerId === mv.id) { let x = (e.clientX - mv.x) / 44, y = (e.clientY - mv.y) / 44; const l = Math.hypot(x, y); C.forte = l > 1.02 ? 1 : l < .8 ? 0 : C.forte;          // empurrar até a borda já corre
    if (l > 1) { x /= l; y /= l; if (l > 1.3) { mv.x = e.clientX - x * 57; mv.y = e.clientY - y * 57; manche.style.left = mv.x + 'px'; manche.style.top = mv.y + 'px'; } }          // o manche acompanha o dedo: nunca se perde
    const m = Math.hypot(x, y), g = m < .1 ? 0 : Math.min(1, (m - .1) / .62) / m; C.x = x * g; C.y = y * g; pino.style.left = 60 + x * 46 + 'px'; pino.style.top = 60 + y * 46 + 'px'; } else if (ol && e.pointerId === ol.id) { const k = C.toque ? 1.5 : 1.15; C.dx += (e.clientX - ol.x) * k; C.dy += (e.clientY - ol.y) * k; ol.x = e.clientX; ol.y = e.clientY; } });
  const solta = e => { if (mv && e.pointerId === mv.id) fimMv(); if (ol && e.pointerId === ol.id) ol = null; }; for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(ev, solta);
  C.zera = () => { fimMv(); ol = null; C.dx = C.dy = 0; }; const some = () => { C.zera(); for (const k in tec) tec[k] = 0; };   // nada fica preso ao trocar de aplicativo ou recomeçar
  for (const ev of ['touchend', 'touchcancel']) document.addEventListener(ev, e => { if (!e.touches.length) { fimMv(); if (C.toque) ol = null; } }, true); document.addEventListener('visibilitychange', () => { if (document.hidden) some(); }); addEventListener('pagehide', some);
  addEventListener('keydown', e => { if (!naoEntrada(e)) return; tec[e.code] = 1; if (/^Arrow|Space/.test(e.code) && !e.target.closest?.('button,a')) e.preventDefault(); if (!e.repeat) { const letra = { KeyE: 'E', KeyF: 'F', KeyQ: 'Q' }[e.code]; if (letra) C.tecla(letra); if (/^Digit[123]$/.test(e.code)) C.acao('bar' + (e.code[5] - 1)); if (e.code === 'KeyT') C.acao('turbo'); if (e.code === 'Space') C.acao('espaco'); if (e.code === 'KeyG') C.acao('empurra'); if (e.code === 'KeyC') C.acao('rola'); } }); addEventListener('keyup', e => { tec[e.code] = 0; }); addEventListener('blur', some);
  C.eixos = () => { let x = C.x + (tec.KeyD || tec.ArrowRight ? 1 : 0) - (tec.KeyA || tec.ArrowLeft ? 1 : 0), y = C.y + (tec.KeyS || tec.ArrowDown ? 1 : 0) - (tec.KeyW || tec.ArrowUp ? 1 : 0); const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; };
  C.aperta = c => !!tec[c]; C.umDedo = () => !!mv && !ol; C.correndo = () => C.correr || !!C.forte || !!(tec.ShiftLeft || tec.ShiftRight); return C;
}
