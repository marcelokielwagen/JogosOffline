// Texturas feitas na hora (sem arquivos): madeira, feltro e papel. Saem em cinza; a cor vem do CSS (background-blend-mode), então o tema claro/escuro só troca a cor.
// Uso: Materiais.aplicar(['madeira', 'feltro', 'papel']) cria --tx-madeira, --tx-feltro e --tx-papel na página.
const Materiais = (() => {
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Ruído suave que emenda nas bordas (a textura se repete sem marca).
  function ruido(px, py, semente) {
    const t = new Float32Array(px * py); let s = semente >>> 0 || 1;
    for (let i = 0; i < t.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; t[i] = s / 4294967296; }
    return (u, v) => {
      const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
      return (t[y0 * px + x0] * (1 - fx) + t[y0 * px + x1] * fx) * (1 - fy) + (t[y1 * px + x0] * (1 - fx) + t[y1 * px + x1] * fx) * fy;
    };
  }
  function tela(w, h, cor) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const v = Math.max(0, Math.min(255, cor(i / w, j / h, i, j) * 255)); d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  }
  const FAZ = {
    madeira() { // tábuas com veio comprido, poros e emendas
      const a = ruido(4, 24, 7), b = ruido(9, 96, 21), f = ruido(20, 256, 33), o = ruido(3, 5, 5), T = 4;
      return tela(512, 512, (u, v) => {
        const t = Math.floor(v * T), uu = u + t * .37, na = v * T - t, onda = o(uu, v) * .06;
        const anel = .5 + .5 * Math.sin((a(uu, v + onda) * 9 + b(uu, v) * 2.2) * 6.283);
        const junta = Math.min(na, 1 - na) * 128, risco = junta < 1.6 ? -.3 * (1 - junta / 1.6) : 0;
        return .5 + (anel - .5) * .13 + (b(uu, v) - .5) * .16 + (f(uu, v) - .5) * .2 + (t % 2 ? .02 : -.02) + (a(t * .31, t * .2) - .5) * .12 + risco;
      });
    },
    feltro() { // fibras curtas e embaralhadas
      const g = ruido(256, 256, 11), m = ruido(64, 64, 17), n = ruido(6, 6, 3), d1 = ruido(128, 40, 41), d2 = ruido(40, 128, 43);
      return tela(256, 256, (u, v) => .5 + (g(u, v) - .5) * .3 + (m(u, v) - .5) * .1 + (n(u, v) - .5) * .06 + (d1(u, v) - .5) * .12 + (d2(u, v) - .5) * .12);
    },
    papel() { // fibras finas e manchas muito leves
      const g = ruido(256, 256, 61), m = ruido(40, 40, 67), n = ruido(5, 5, 71), f = ruido(18, 160, 73);
      return tela(256, 256, (u, v) => .5 + (g(u, v) - .5) * .1 + (m(u, v) - .5) * .06 + (n(u, v) - .5) * .06 + (f(u, v) - .5) * .05);
    },
  };
  const feitas = {};
  const canvas = nome => feitas[nome] = feitas[nome] || FAZ[nome]();
  // Endereço curto (blob) da imagem. Não usar data: aqui: o texto enorme dentro do CSS deixa cada quadro da animação lento.
  function url(cv, tipo = 'image/png', q) { const b = atob(cv.toDataURL(tipo, q).split(',')[1]), d = new Uint8Array(b.length); for (let i = 0; i < d.length; i++) d[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([d], { type: tipo })); }
  function aplicar(nomes) { nomes.forEach(n => document.documentElement.style.setProperty('--tx-' + n, `url(${url(canvas(n), 'image/jpeg', .86)})`)); }
  return { aplicar, canvas, url, calmo };
})();
