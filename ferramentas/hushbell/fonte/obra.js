/* Obra: o "pedreiro". Junta blocos, escadas, arcos e enfeites numa malha só.

   A grade: o bloco (x,y,z) ocupa x±.5, z±.5 e vai de y até y+1 na altura.
   A câmera olha sempre na direção (1,1,1). Por isso o bloco (x,y,z) e o bloco (x+k,y+k,z+k)
   aparecem EXATAMENTE no mesmo lugar da tela: é daí que nascem todas as ilusões do jogo.   */
/* Tema "sombrio": pedra velha e fria, peças que giram em vermelho-sangue, bronze gasto. Todas as cores passam por aqui, então a troca é num lugar só. */
const MAPA_TEMA = {
  '#dc9b78': '#8f8a82', '#d18f6d': '#827d76', '#dd9d7a': '#938e86', '#d79572': '#86817a', '#e0a883': '#9a958c', '#e2b288': '#8c877f',   // paredes: fiadas de pedra
  '#e6b090': '#9b958b', '#e2a987': '#8d8880', '#d9a988': '#7d7972', '#cf9272': '#4c4843', '#c4806a': '#45413d',                         // torres e nichos
  '#dca588': '#a09a90', '#e0b07c': '#8a847b', '#f0dcbc': '#b9b2a5', '#7a4a44': '#14110f', '#b9a27c': '#4b4439',                         // topos e vãos
  '#b2d5c3': '#a5281c', '#f4e7cd': '#c9705a',                                                                                           // peças que giram: vermelho-sangue
  '#e3b75e': '#d9a441', '#e0b05a': '#a98346', '#f0cf86': '#c39c58', '#8a5a48': '#4a3d33', '#b88a48': '#8a6a3a',                         // bronze, corda, haste
  '#5fb3a3': '#8c1f16', '#6fc0ae': '#8c1f16', '#f2c867': '#c99a4a', '#f7dc9c': '#d9b268', '#6d4538': '#2c2320',                         // sininho e lenço
  '#ee9440': '#2b2724', '#f7b35e': '#8c1f16', '#f4e3c6': '#3a3431', '#dd6f58': '#7c1b14'                                                // capuz e guarda-chuva
};
const CM = {}; const cor = h => CM[h] || (CM[h] = new THREE.Color(MAPA_TEMA[h] || h));
const luzTema = c => c;
const sorte = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const DIRS = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] };

class Obra {
  constructor() { this.rampas = []; this.ocupado = new Set(); this.blocos = new Map(); this.p = []; this.n = []; this.c = []; this.uv = []; this.tam = []; this.b = []; this.x = []; }
  chave(x, y, z) { return x + ',' + y + ',' + z; }
  tem(x, y, z) { return this.blocos.has(this.chave(x, y, z)); }
  // op: lado, topo (cores), piso (ladrilho), faces ('xyz' com sinal: só estas), semBorda (lista de faces sem linha clara)
  bloco(x, y, z, op) { this.blocos.set(this.chave(x, y, z), { x, y, z, ...op }); return this; }
  tira(x, y, z) { this.blocos.delete(this.chave(x, y, z)); return this; }
  cheio(x0, x1, y0, y1, z0, z1, op) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.bloco(x, y, z, typeof op === 'function' ? op(x, y, z) : op); return this; }

  // um retângulo com cor, linhas claras nas bordas marcadas, sombra de canto (ao), luz própria e ladrilho
  face(q, n, cr, tam, bordas, ao = [1, 1, 1, 1], luz = 0, piso = 0) {
    const uv = [[0, 0], [tam[0], 0], [tam[0], tam[1]], [0, tam[1]]];
    const ordem = ao[0] + ao[2] > ao[1] + ao[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
    for (const i of ordem) { this.p.push(...q[i]); this.n.push(...n); this.c.push(cr.r, cr.g, cr.b); this.uv.push(...uv[i]); this.tam.push(...tam); this.b.push(...bordas); this.x.push(ao[i], luz, piso); }
  }
  // caixa livre. faces: quais desenhar; bordas: linhas claras
  caixa(x0, y0, z0, x1, y1, z1, cr, { topo = cr, faces = '+x-x+y-y+z-z', linha = 1, luz = 0, piso = 0 } = {}) {
    const mi = [x0, y0, z0], ma = [x1, y1, z1], nomes = 'xyz';
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
      if (!faces.includes((s > 0 ? '+' : '-') + nomes[a])) continue;
      const u = (a + 1) % 3, v = (a + 2) % 3, n = [0, 0, 0]; n[a] = s;
      const pt = (pu, pv) => { const r = []; r[a] = s > 0 ? ma[a] : mi[a]; r[u] = pu ? ma[u] : mi[u]; r[v] = pv ? ma[v] : mi[v]; return r; };
      const q = [pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], t = [ma[u] - mi[u], ma[v] - mi[v]];
      this._vira(q, n, cor(a === 1 && s > 0 ? topo : cr), t, [linha, linha, linha, linha], [1, 1, 1, 1], luz, a === 1 && s > 0 ? piso : 0, s);
    }
    return this;
  }
  _vira(q, n, cr, t, bo, ao, luz, piso, s) { if (s > 0) this.face(q, n, cr, t, bo, ao, luz, piso); else this.face([q[0], q[3], q[2], q[1]], n, cr, [t[1], t[0]], [bo[2], bo[3], bo[0], bo[1]], [ao[0], ao[3], ao[2], ao[1]], luz, piso); }

  // peça qualquer do Three.js
  geo(g, cr, { m = null, luz = 0, ao = null, fosco = 0 } = {}) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); if (!g.attributes.normal) g.computeVertexNormals();
    const P = g.attributes.position, N = g.attributes.normal, k = cor(cr);
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(k.r, k.g, k.b); this.uv.push(.5, .5); this.tam.push(1, 1); this.b.push(0, 0, 0, 0); this.x.push(ao ? ao(P.getX(i), P.getY(i), P.getZ(i)) : 1 - fosco, luz, 0); }
    return this;
  }
  // escada numa casa: sobe 1 na direção dada
  escada(x, y, z, dir, lado, topo, degraus = 4) {
    const [dx, dz] = DIRS[dir], k = 1 / degraus; this.rampas.push({ x, y, z, d: [dx, dz] });   // rampa: sobe de y para y+1 na direção d
    for (let i = 0; i < degraus; i++) {
      const a = -.5 + i * k, y1 = y + (i + 1) * k; let x0 = x - .5, x1 = x + .5, z0 = z - .5, z1 = z + .5;
      if (dx > 0) x0 = x + a; if (dx < 0) x1 = x - a; if (dz > 0) z0 = z + a; if (dz < 0) z1 = z - a;
      this.caixa(x0, y, z0, x1, y1, z1, lado, { topo, linha: .55, faces: '+x-x+y+z-z' });
    }
    return this;
  }
  // parede com vão em arco. eixo: 'x' (parede ao longo de x) ou 'z'; cx,cz centro; y base; l largura, h altura, e espessura, r raio do vão
  arco(eixo, cx, y, cz, l, h, e, r, cr, pe = 0) {
    const s = new THREE.Shape(), m = l / 2; s.moveTo(-m, 0); s.lineTo(-m, h); s.lineTo(m, h); s.lineTo(m, 0); s.lineTo(r, 0); s.lineTo(r, pe); s.quadraticCurveTo(r, pe + r * .62, 0, pe + r); s.quadraticCurveTo(-r, pe + r * .62, -r, pe); s.lineTo(-r, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -e / 2); if (eixo === 'z') g.rotateY(Math.PI / 2);
    return this.geo(g, cr, { m: new THREE.Matrix4().makeTranslation(cx, y, cz) });
  }
  // nicho: desenho de porta ou janela em arco colado numa parede virada para +x ou +z
  nicho(dir, x, y, z, l, h, cr, { luz = 0, moldura = null } = {}) {
    const forma = (w, a) => { const s = new THREE.Shape(), m = w / 2; s.moveTo(-m, 0); s.lineTo(m, 0); s.lineTo(m, a - m * 1.5); s.quadraticCurveTo(m, a - m * .7, 0, a); s.quadraticCurveTo(-m, a - m * .7, -m, a - m * 1.5); s.lineTo(-m, 0); return new THREE.ShapeGeometry(s, 16); };
    const põe = (g, f, k, lz) => { if (dir === '+x') { g.rotateY(Math.PI / 2); g.translate(x + f, y, z); } else g.translate(x, y, z + f); this.geo(g, k, { luz: lz, ao: lz ? null : (a, b) => .8 + .2 * Math.min(1, (b - y) / h) }); };
    if (moldura) põe(forma(l + .16, h + .1), .006, moldura, 0);
    põe(forma(l, h), .012, cr, luz);
    // no escuro de alguns vãos, dois olhos que abrem e fecham
    if (cr === '#7a4a44' && l > .4 && sorte(x, y, z) > .35) for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(.036, 12); g.scale(1.25, .8, 1); g.translate(s * .085, h * .62, 0); põe(g, .02, '#ffffff', 2); }
    return this;
  }
  // escadinhas em triângulo encostadas na parede, como nos poços de degraus
  pocoDegraus(dir, x, y, z, niveis, s, cr, topo) {
    for (let k = 0; k < niveis; k++) { const w = (niveis - k) * s, y0 = y + k * s; if (dir === '+z') this.caixa(x - w, y0, z, x + w, y0 + s, z + s, cr, { topo, linha: .5, faces: '+x-x+y+z' }); else this.caixa(x, y0, z - w, x + s, y0 + s, z + w, cr, { topo, linha: .5, faces: '+x+y+z-z' }); }
    return this;
  }
  // árvores e arbustos ocupam a casa onde estão: o sino não passa por cima
  cipreste(x, y, z, h) {   // árvore morta, retorcida
    this.ocupado.add(this.chave(Math.round(x), y, Math.round(z))); let n = 0; const cima = new THREE.Vector3(0, 1, 0), s = (k) => sorte(x * 3 + n, y + k, z * 5 + n * .7);
    const ramo = (p, d, c, r, prof) => { const q = p.clone().addScaledVector(d, c); this.geo(new THREE.CylinderGeometry(r * .62, r, c * 1.05, prof > 1 ? 8 : 5), '#4a3d33', { m: new THREE.Matrix4().compose(p.clone().lerp(q, .5), new THREE.Quaternion().setFromUnitVectors(cima, d), new THREE.Vector3(1, 1, 1)) }); if (!prof) return; for (let k = 0; k < 2 + (prof > 2 ? 1 : 0); k++) { n++; ramo(q, d.clone().add(new THREE.Vector3(s(1) - .5, .1 + s(2) * .25, s(3) - .5).multiplyScalar(1.5)).normalize(), c * (.6 + s(4) * .18), r * .6, prof - 1); } };
    ramo(new THREE.Vector3(x, y - .05, z), new THREE.Vector3((s(5) - .5) * .3, 1, (s(6) - .5) * .3).normalize(), h * .36, Math.min(.095, .03 + h * .026), 3); return this;
  }
  arbusto(x, y, z, r) {   // lápide torta
    this.ocupado.add(this.chave(Math.round(x), y, Math.round(z))); const l = r * .85, a = r * 2.5, f = new THREE.Shape(); f.moveTo(-l, 0); f.lineTo(l, 0); f.lineTo(l, a - l); f.absarc(0, a - l, l, 0, Math.PI, false); f.lineTo(-l, 0);
    const g = new THREE.ExtrudeGeometry(f, { depth: .12, bevelEnabled: false, curveSegments: 10 }); g.translate(0, -.03, -.06); g.rotateZ((sorte(x, y, z) - .5) * .28); g.rotateY((sorte(z, x, y) - .5) * .6 + .3);
    return this.geo(g, '#f0dcbc', { m: new THREE.Matrix4().makeTranslation(x, y, z), ao: (q, b) => .5 + .5 * Math.min(1, (b - y) / a) });
  }

  // transforma os blocos em faces, com sombra de canto e linhas claras só nas quinas de verdade
  fechar() {
    for (const bl of this.blocos.values()) {
      const c = [bl.x, bl.y, bl.z], mi = [bl.x - .5, bl.y, bl.z - .5], v01 = (sorte(...c) - .5) * .07;
      for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
        const nome = (s > 0 ? '+' : '-') + 'xyz'[a]; if (bl.faces && !bl.faces.includes(nome)) continue;
        const viz = (...d) => { const r = [...c]; for (const [e, k] of d) r[e] += k; return this.tem(...r); };
        if (viz([a, s]) && !bl.faces) continue;
        const u = (a + 1) % 3, w = (a + 2) % 3, n = [0, 0, 0]; n[a] = s;
        const pt = (i, j) => { const r = [...mi]; if (s > 0) r[a] += 1; r[u] += i; r[w] += j; return r; };
        const canto = (i, j) => { const A = viz([a, s], [u, i ? 1 : -1]), B = viz([a, s], [w, j ? 1 : -1]), D = viz([a, s], [u, i ? 1 : -1], [w, j ? 1 : -1]); return 1 - (A && B ? 3 : A + B + D) * .15; };
        const quina = (e, k) => (!viz([e, k]) && !viz([a, s], [e, k])) ? 1 : 0;
        const bo = bl.semBorda && bl.semBorda.includes(nome) ? [0, 0, 0, 0] : bl.bordas && bl.bordas[nome] || [quina(u, -1), quina(u, 1), quina(w, -1), quina(w, 1)];
        const k = cor(a === 1 && s > 0 ? (bl.topo || bl.lado) : bl.lado).clone(); k.offsetHSL(0, 0, v01 * .5);
        this._vira([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], n, k, [1, 1], bo, bl.faces ? [1, 1, 1, 1] : [canto(0, 0), canto(1, 0), canto(1, 1), canto(0, 1)], 0, a === 1 && s > 0 && bl.piso ? 1 : 0, s);
      }
    }
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aUv', F(this.uv, 2)); g.setAttribute('aTam', F(this.tam, 2)); g.setAttribute('aBorda', F(this.b, 4)); g.setAttribute('aExtra', F(this.x, 3));
    g.computeBoundingSphere(); return g;
  }
}
