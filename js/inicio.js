// Menu estilo loja: uma lista só, por categoria. Tocar em qualquer jogo abre direto.
(() => {
  const $ = s => document.querySelector(s), raiz = document.documentElement, N = JOGOS.length;
  const esc = s => s.replace(/&/g, '&amp;');

  // ---------- Lista ----------
  const data = s => s.replace(/(\d+)-(\d+)-(\d+) (.+)/, '$3/$2/$1 às $4');
  const versao = j => { const v = VERSOES[j.u.split('/')[0]]; return v ? `<small class="ver">${v[0]} · ${data(v[1])}</small>${v[2] ? `<small class="ver">${esc(v[2])}</small>` : ''}` : ''; };
  const linha = j => `<a class="cartao linha" href="jogos/${j.u}"><img class="ico" src="icones/jogos/${j.c}.webp" width="240" height="240" alt="" decoding="async"><span class="txt"><b>${esc(j.n)}</b><small>${esc(j.f)}</small>${versao(j)}</span><span class="jogar">Jogar</span></a>`;
  $('#todos').innerHTML = CATEGORIAS.map(([k, n]) => `<section class="bloco" id="cat-${k}"><h2>${n}</h2><div class="lista">${JOGOS.filter(j => j.k === k).map(linha).join('')}</div></section>`).join('');

  $('#atualizado').textContent = `Última atualização: ${data(ATUALIZADO[0])}\n${ATUALIZADO[1]}`;

  // ---------- Ao voltar de um jogo, fica na mesma altura ----------
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.addEventListener('click', e => { if (e.target.closest('a.cartao')) try { sessionStorage.setItem('jo:menu-y', scrollY); } catch (x) {} });
  try { scrollTo(0, +sessionStorage.getItem('jo:menu-y') || 0); } catch (x) {}

  // ---------- Tema: a barra do celular acompanha o fundo da loja ----------
  const cor = () => { const claro = raiz.dataset.tema === 'claro', m = $('meta[name="theme-color"]'), c = claro ? '#ffffff' : '#000000'; if (m.content !== c) m.content = c; $('#tema b').textContent = claro ? 'Claro' : 'Escuro'; };
  new MutationObserver(cor).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
  document.addEventListener('DOMContentLoaded', cor); cor();
  $('#tema').addEventListener('click', () => $('[data-acao="tema"]').click());

  // ---------- Guardar no aparelho: resumo no fim da lista ----------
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

})();
