// Menu estilo loja: abas Hoje, Jogos e Buscar. Tocar em qualquer jogo abre direto.
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
  const esc = s => s.replace(/&/g, '&amp;');
  const sem = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const nomeCat = Object.fromEntries(CATEGORIAS), href = j => 'jogos/' + j.u;

  // ---------- Desenho dos cartões ----------
  const icone = j => `<img class="ico" src="icones/jogos/${j.c}.webp" width="240" height="240" alt="" decoding="async">`;
  const linha = j => `<a class="cartao linha" href="${href(j)}" data-c="${j.c}">${icone(j)}<span class="txt"><b>${esc(j.n)}</b><small>${esc(j.f)}</small></span><span class="jogar">Jogar</span></a>`;
  const grande = (j, rotulo) => `<a class="cartao grande" href="${href(j)}" data-c="${j.c}"><img class="capa" src="capas/${j.c}.webp" width="720" height="900" alt="" decoding="async">
    <span class="sobre"><i>${rotulo}</i><strong>${esc(j.n)}</strong><em>${esc(j.d)}</em></span>
    <span class="pe">${icone(j)}<span class="txt"><b>${esc(j.n)}</b><small>${esc(j.f)}</small></span><span class="jogar">Jogar</span></span></a>`;
  const bloco = (titulo, lista, id) => `<section class="bloco"${id ? ` id="${id}"` : ''}><h2>${titulo}</h2><div class="lista">${lista.map(linha).join('')}</div></section>`;

  // ---------- Hoje ----------
  const agora = new Date(), dia = Math.floor((Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate())) / 864e5);
  $('#data').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const N = JOGOS.length, doDia = JOGOS[dia * 5 % N], outro = JOGOS[(dia * 5 + 7) % N];
  const cat = CATEGORIAS.filter(([k]) => JOGOS.filter(j => j.k === k).length > 2)[dia % 3];
  const recentes = () => JO.carregar('recentes', []).map(c => JOGOS.find(j => j.c === c)).filter(Boolean);
  function hoje() {
    const r = recentes().slice(0, 3);
    $('#hoje').innerHTML = (r.length ? bloco('Continuar jogando', r) : '') + grande(doDia, 'Jogo do dia') + bloco(cat[1], JOGOS.filter(j => j.k === cat[0]).slice(0, 4)) + grande(outro, 'Que tal este?');
  }
  hoje();

  // ---------- Jogos ----------
  const destaque = [2, 9, 13, 4, 11].map(n => JOGOS[(n + dia) % N]);
  $('#vitrine .swiper-wrapper').innerHTML = destaque.map(j => `<div class="swiper-slide"><a class="cartao faixa" href="${href(j)}" data-c="${j.c}"><i>${nomeCat[j.k]}</i><b>${esc(j.n)}</b><small>${esc(j.f)}</small><span class="quadro"><img src="capas/${j.c}.webp" width="720" height="900" alt="" decoding="async"><span class="jogar">Jogar</span></span></a></div>`).join('');
  $('#todos').innerHTML = CATEGORIAS.map(([k, n]) => bloco(n, JOGOS.filter(j => j.k === k), 'cat-' + k)).join('');
  let carrossel = null;
  const ligarVitrine = () => { if (!carrossel && window.Swiper) carrossel = new Swiper('#vitrine', { slidesPerView: 'auto', spaceBetween: 12, slidesOffsetBefore: 20, slidesOffsetAfter: 20, speed: 350 }); };

  // ---------- Buscar ----------
  const campo = $('#campo');
  function buscar() {
    const q = sem(campo.value.trim()), r = JOGOS.filter(j => sem(j.n + ' ' + j.f + ' ' + j.d + ' ' + nomeCat[j.k]).includes(q));
    $('#achados').innerHTML = r.length ? `<div class="lista">${r.map(linha).join('')}</div>` : '<p class="vazio">Nenhum jogo com esse nome.</p>';
  }
  campo.addEventListener('input', buscar);
  $('#busca').addEventListener('submit', e => { e.preventDefault(); campo.blur(); });

  // ---------- Abas (lembra a aba e a rolagem ao voltar de um jogo) ----------
  const ler = () => { try { return JSON.parse(sessionStorage.getItem('jo:menu')) || {}; } catch (e) { return {}; } };
  const mem = Object.assign({ aba: 'hoje', y: {} }, ler());
  const guardar = () => { mem.y[mem.aba] = scrollY; try { sessionStorage.setItem('jo:menu', JSON.stringify(mem)); } catch (e) {} };
  function aba(a, y) {
    mem.aba = a;
    $$('.tela').forEach(t => t.hidden = t.id !== 'tela-' + a);
    $$('.abas button').forEach(b => b.setAttribute('aria-current', b.dataset.aba === a ? 'page' : 'false'));
    if (a === 'jogos') ligarVitrine();
    scrollTo(0, y || 0);
  }
  $$('.abas button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.aba === mem.aba) return scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    guardar(); aba(b.dataset.aba, mem.y[b.dataset.aba]);
  }));

  // ---------- Abrir ----------
  document.addEventListener('click', e => {
    const a = e.target.closest('a.cartao'); if (!a) return;
    JO.salvar('recentes', [a.dataset.c, ...JO.carregar('recentes', []).filter(c => c !== a.dataset.c)].slice(0, 6));
    guardar();
  });
  addEventListener('pageshow', e => { if (e.persisted) hoje(); });

  // ---------- Tema: a barra do celular acompanha o fundo da loja ----------
  const cor = () => { const claro = raiz.dataset.tema === 'claro', m = $('meta[name="theme-color"]'), c = claro ? '#ffffff' : '#000000'; if (m.content !== c) m.content = c; $('#tema b').textContent = claro ? 'Claro' : 'Escuro'; };
  new MutationObserver(cor).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
  document.addEventListener('DOMContentLoaded', cor); cor();
  $('#tema').addEventListener('click', () => $('[data-acao="tema"]').click());

  // ---------- Guardar no aparelho: resumo no fim da aba Jogos ----------
  if (window.caches && 'serviceWorker' in navigator) {
    const el = $('#status-offline'); el.dataset.selos = '1';
    let lista = null, falhas = 0;
    const conferir = async () => {
      try {
        if (!lista) lista = ((await fetch('sw.js').then(r => r.text())).match(/'\.\/[^']*'/g) || []).map(s => new URL(s.slice(1, -1), location.href).href);
        const nomes = (await caches.keys()).filter(n => n.startsWith('jogos-offline-')).sort();
        const c = nomes.length ? await caches.open(nomes[nomes.length - 1]) : null, tem = new Set(c ? (await c.keys()).map(r => r.url) : []);
        let prontos = 0;
        for (const j of JOGOS) {
          const meus = lista.filter(u => u.includes('/jogos/' + j.u.split('/')[0] + '/')), ok = meus.length && meus.every(u => tem.has(u));
          if (ok) prontos++;
        }
        const feito = lista.filter(u => tem.has(u)).length;
        if (feito >= lista.length) { el.textContent = `✓ Todos os ${N} jogos prontos para jogar sem internet`; el.className = 'ok'; return; }
        el.className = '';
        el.innerHTML = `Guardando os jogos no aparelho: ${prontos} de ${N} prontos<span class="barra"><i style="width:${Math.round(100 * feito / lista.length)}%"></i></span>`;
      } catch (e) {
        if (++falhas > 3) return;
      }
      setTimeout(conferir, 700);
    };
    addEventListener('load', () => setTimeout(conferir, 300));
  }

  buscar();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  aba(['hoje', 'jogos', 'buscar'].includes(mem.aba) ? mem.aba : 'hoje', mem.y[mem.aba]);
  addEventListener('load', () => { if (mem.aba === 'jogos') ligarVitrine(); });
})();
