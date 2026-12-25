// Botão "Sair" padrão de todos os jogos, e a regra de quem veio da suíte ou entrou direto pelo link do jogo.
// Todo jogo que carrega este arquivo no <head> ganha sozinho o botão no canto de cima à esquerda (também durante a partida).
// O botão para o jogo (imagem, relógio e som) e abre: Voltar para os jogos / Fechar tudo / Continuar jogando.
// Quem entrou direto pelo link não vê "Voltar para os jogos" nem os outros links para ../../index.html (o #voltar das Cruzadas e do Caça-Palavras é interno e fica).
// Jogo novo: deixar livre o canto (66 x 44 px a partir de 10,8). Páginas com o cabeçalho .topo do comum.js recebem o botão dentro dele.
(() => {
  const raiz = new URL('../', document.currentScript.src), aqui = location.pathname;
  const eSuite = p => p === raiz.pathname || p === raiz.pathname + 'index.html';
  const K = 'jo:suite:', ler = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const por = (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) {} };
  if (eSuite(aqui)) {
    // reforço para navegadores que escondem de onde a pessoa veio
    document.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a.cartao');
      if (a && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) por(K + 'clique', new URL(a.href).pathname);
    });
    return;
  }
  let veio = ler(K + 'clique') === aqui;
  por(K + 'clique', '');
  try { const r = new URL(document.referrer); veio = veio || (r.origin === location.origin && eSuite(r.pathname)); } catch (e) {}
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (!veio && nav && nav.type !== 'navigate') veio = ler(K + aqui) === '1';
  por(K + aqui, veio ? '1' : '');
  if (!veio) {
    document.documentElement.classList.add('direto');
    const st = document.createElement('style');
    st.textContent = '.direto a[href="../../index.html"]:not(#voltar),.direto .jo-sair-grande{display:none!important}';
    document.head.appendChild(st);
  }

  // ---------- Parar o jogo enquanto a janela está aberta ----------
  // Os quadros ficam guardados e o relógio do jogo (performance.now) congela, então nada pula quando a pessoa continua.
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), agora = performance.now.bind(performance);
  const fila = new Map(), sons = new Set();
  let parado = false, desde = 0, atraso = 0, ficha = 0, calados = [];
  window.requestAnimationFrame = f => {
    if (parado) { fila.set(--ficha, f); return ficha; }
    const id = raf(t => { if (parado) fila.set(id, f); else f(t - atraso); });
    return id;
  };
  window.cancelAnimationFrame = id => { fila.delete(id); caf(id); };
  performance.now = () => (parado ? desde : agora()) - atraso;
  for (const n of ['AudioContext', 'webkitAudioContext']) {
    const A = window[n];
    if (A) window[n] = class extends A { constructor(...a) { super(...a); sons.add(this); } };
  }
  const parar = () => {
    if (parado) return;
    parado = true; desde = agora(); document.documentElement.dataset.saindo = '1';
    calados = [...sons].filter(c => c.state === 'running'); calados.forEach(c => c.suspend().catch(() => {}));
  };
  const seguir = () => {
    if (!parado) return;
    atraso += agora() - desde; parado = false; delete document.documentElement.dataset.saindo;
    calados.forEach(c => c.resume().catch(() => {})); calados = [];
    const l = [...fila]; fila.clear(); l.forEach(([, f]) => requestAnimationFrame(f));
  };

  // ---------- Botão e janela (isolados do estilo de cada jogo) ----------
  const CSS = `:host{all:initial;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:host(.solto){position:fixed;z-index:2147482000;left:calc(10px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top))}
:host(.preso){display:block;flex:none}
button{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none}
:focus-visible{outline:3px solid #4aa3ff;outline-offset:2px}
.sair{display:flex;align-items:center;justify-content:center;gap:5px;width:66px;height:44px;margin:0;padding:0;border:1px solid rgba(255,255,255,.28);border-radius:14px;background:rgba(20,20,24,.72);color:#fff;font-size:15px;font-weight:650}
.sair svg{width:12px;height:12px;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
button:active{opacity:.75}
dialog{box-sizing:border-box;width:min(88vw,340px);max-height:94dvh;overflow:auto;margin:auto;padding:20px;border:1px solid rgba(255,255,255,.14);border-radius:22px;background:#1c1c1e;color:#fff;text-align:center}
dialog::backdrop{background:rgba(0,0,0,.62)}
h2{margin:0 0 4px;font-size:21px;font-weight:700}p{margin:0 0 14px;font-size:15px;color:#b4b4bb}
.op{display:block;width:100%;min-height:52px;margin:8px 0 0;padding:8px 12px;border:0;border-radius:14px;background:#2c2c2e;color:#fff;font-size:17px;font-weight:650}
.op small{display:block;margin-top:1px;font-size:13px;font-weight:450;color:#b4b4bb}
.op.forte{background:#0a6fdc}.op.leve{background:none;color:#6cb4ff}
@media (max-height:420px){dialog{padding:14px 20px}p{margin-bottom:4px}.op{min-height:46px;margin-top:6px}}`;
  const suite = new URL('index.html', raiz).href;
  function criar(classe) {
    const h = document.createElement('jo-saida'), s = h.attachShadow({ mode: 'open' });
    h.className = classe;
    s.innerHTML = `<style>${CSS}</style><button class="sair" type="button" aria-label="Sair do jogo"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/></svg>Sair</button>
<dialog aria-label="Sair do jogo"><h2>Sair do jogo</h2><p>O jogo está parado.</p>
${veio ? '<button class="op forte" type="button" data-f="jogos">Voltar para os jogos</button>' : ''}<button class="op" type="button" data-f="fechar">Fechar tudo<small>e voltar para o celular</small></button><button class="op leve" type="button" data-f="seguir">Continuar jogando</button></dialog>`;
    const d = s.querySelector('dialog');
    s.querySelector('.sair').addEventListener('click', () => { if (!d.open) { parar(); d.showModal(); } });
    d.addEventListener('close', seguir);
    d.addEventListener('click', ev => {
      const b = ev.target.closest('[data-f]'), f = b ? b.dataset.f : ev.target === d ? 'fora' : '';
      if (f === 'jogos') location.href = suite;
      else if (f === 'fechar') fechar();
      else if (f === 'seguir') d.close();
      else if (f === 'fora') { const r = d.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) d.close(); }
    });
    // o toque no botão e na janela não chega ao jogo que está atrás
    for (const n of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'keydown', 'keyup', 'wheel']) h.addEventListener(n, ev => ev.stopPropagation());
    // celular guardou a página e a pessoa voltou para ela: a janela não fica aberta
    addEventListener('pageshow', ev => { if (ev.persisted && d.open) d.close(); });
    return h;
  }
  // O navegador só deixa uma página se fechar em alguns casos (no iPhone, nunca). Quando não deixa, o jogo é desligado
  // de verdade e aparece a página fechado.html, que ensina o gesto para voltar ao celular.
  function fechar() {
    por('jo:fechou', veio ? 'suite' : aqui + location.search);
    window.close();
    setTimeout(() => location.replace(new URL('fechado.html', raiz).href), 120);
  }
  window.JO_SAIDA = { criar };
  // espera o comum.js, que põe o botão dentro do cabeçalho .topo
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => { if (!document.querySelector('jo-saida')) document.body.appendChild(criar('solto')); }));
})();
