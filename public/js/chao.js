// Mapa do chão de cada sala: descobre sozinho, pela geometria do modelo, onde dá para pisar. Também acha caminhos.
// Coordenadas em metros como na planta: x = largura, y = profundidade (no three, z = -y).
import * as THREE from 'three';

const CEL = 0.05, RAIO = 0.17, BAIXO = 0.24, ALTO = 1.62; // o que estiver entre BAIXO e ALTO bloqueia a passagem

function cortar(pol, h, acima) { // recorta um polígono pela altura
  const r = [];
  for (let i = 0; i < pol.length; i++) {
    const a = pol[i], b = pol[(i + 1) % pol.length], da = acima ? a[1] - h : h - a[1], db = acima ? b[1] - h : h - b[1];
    if (da >= 0) r.push(a);
    if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); r.push([a[0] + (b[0] - a[0]) * k, h, a[2] + (b[2] - a[2]) * k]); }
  }
  return r;
}

/** vaos = retângulos [x0, y0, x1, y1] abertos na parede, por onde se passa. limites = [x0, y0, x1, y1]; inicio = [x, y] de um ponto onde se pode pisar. */
export function mapearChao(modelo, limites, inicio, vaos = []) {
  const [x0, y0, x1, y1] = limites, nx = Math.ceil((x1 - x0) / CEL), ny = Math.ceil((y1 - y0) / CEL);
  const solido = new Uint8Array(nx * ny), altura = new Float32Array(nx * ny), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const celula = (x, z) => { const i = Math.floor((x - x0) / CEL), j = Math.floor((-z - y0) / CEL); return i < 0 || j < 0 || i >= nx || j >= ny ? -1 : j * nx + i; };
  const pintar = (a, b, c, fn) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]), Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2])) / (CEL * 0.8)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = i / n, q = j / n, r = 1 - p - q, k = celula(a[0] * p + b[0] * q + c[0] * r, a[2] * p + b[2] * q + c[2] * r); if (k >= 0) fn(k, a[1] * p + b[1] * q + c[1] * r); }
  };
  modelo.updateMatrixWorld(true);
  modelo.traverse((o) => {
    if (!o.isMesh || !o.visible || o.userData.vazio) return; const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
    for (let t = 0; t < n; t += 3) {
      for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(o.matrixWorld);
      const alto = Math.max(v[0].y, v[1].y, v[2].y), baixo = Math.min(v[0].y, v[1].y, v[2].y); if (baixo > ALTO) continue;
      const tri = v.map((p) => [p.x, p.y, p.z]);
      if (alto <= BAIXO) { if (alto > 0.06 && alto - baixo < 0.01) pintar(...tri, (c, h) => { if (h > altura[c]) altura[c] = h; }); continue; } // degraus e tablados
      const pol = cortar(cortar(tri, BAIXO, true), ALTO, false);
      for (let k = 1; k + 1 < pol.length; k++) pintar(pol[0], pol[k], pol[k + 1], (c) => { solido[c] = 1; });
    }
  });
  const vao = (x, y) => vaos.some((v) => x > v[0] && x < v[2] && y > v[1] && y < v[3]), abertura = (i, j) => vao(x0 + (i + .5) * CEL, y0 + (j + .5) * CEL);
  // afasta o corpo dos obstáculos e das paredes
  const livre = new Uint8Array(nx * ny), R = Math.ceil(RAIO / CEL), disco = [];
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (Math.hypot(i, j) * CEL <= RAIO) disco.push([i, j]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) livre[j * nx + i] = disco.every(([a, b]) => { const x = i + a, y = j + b; return abertura(x, y) || (x >= 0 && y >= 0 && x < nx && y < ny && !solido[y * nx + x]); }) ? 1 : 0;
  // só vale o que está ligado ao ponto de entrada (nada de aparecer atrás de um armário)
  const centro = (k) => [x0 + (k % nx + 0.5) * CEL, y0 + (Math.floor(k / nx) + 0.5) * CEL];
  const proxima = (x, y, mapa) => { let m = -1, d = Infinity; for (let k = 0; k < mapa.length; k++) if (mapa[k]) { const c = centro(k), e = (c[0] - x) ** 2 + (c[1] - y) ** 2; if (e < d) { d = e; m = k; } } return m < 0 ? Math.max(0, celula(x, -y)) : m; };
  const pisavel = new Uint8Array(nx * ny), fila = [proxima(inicio[0], inicio[1], livre)]; pisavel[fila[0]] = 1;
  for (let q = 0; q < fila.length; q++) { const k = fila[q], i = k % nx; for (const [d, ok] of [[1, i < nx - 1], [-1, i > 0], [nx, true], [-nx, true]]) { const n = k + d; if (ok && n >= 0 && n < nx * ny && livre[n] && !pisavel[n]) { pisavel[n] = 1; fila.push(n); } } }

  const emK = (x, y) => celula(x, -y), pode = (x, y) => { const k = emK(x, y); return k >= 0 && pisavel[k] === 1; };
  const reto = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CEL / 2)); for (let i = 0; i <= n; i++) if (!pode(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  return {
    pode, nx, ny, pisavel, solido, limites, area: fila.length * CEL * CEL,
    altura: (x, y) => { const k = emK(x, y); return k < 0 ? 0 : altura[k]; },
    perto: (x, y) => (pode(x, y) ? [x, y] : centro(proxima(x, y, pisavel))),
    /** Caminho de a até b desviando dos móveis: lista de pontos. */
    caminho(a, b) {
      const ini = proxima(...a, pisavel), fim = proxima(...b, pisavel), g = new Float32Array(nx * ny).fill(Infinity), de = new Int32Array(nx * ny).fill(-1), abertos = [[0, ini]], cf = centro(fim); g[ini] = 0;
      const por = (it) => { abertos.push(it); let i = abertos.length - 1; while (i) { const p = (i - 1) >> 1; if (abertos[p][0] <= abertos[i][0]) break; [abertos[p], abertos[i]] = [abertos[i], abertos[p]]; i = p; } };
      const tirar = () => { const r = abertos[0], u = abertos.pop(); if (abertos.length) { abertos[0] = u; let i = 0; for (;;) { let m = i; for (const f of [2 * i + 1, 2 * i + 2]) if (f < abertos.length && abertos[f][0] < abertos[m][0]) m = f; if (m === i) break; [abertos[m], abertos[i]] = [abertos[i], abertos[m]]; i = m; } } return r; };
      while (abertos.length) {
        const [, k] = tirar(); if (k === fim) break; const i = k % nx;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          if ((!dx && !dy) || i + dx < 0 || i + dx >= nx) continue; const n = k + dx + dy * nx; if (n < 0 || n >= nx * ny || !pisavel[n] || !pisavel[k + dx] || !pisavel[k + dy * nx]) continue;
          const c = g[k] + Math.hypot(dx, dy) * CEL; if (c < g[n]) { g[n] = c; de[n] = k; const p = centro(n); por([c + Math.hypot(p[0] - cf[0], p[1] - cf[1]), n]); }
        }
      }
      const bruto = []; for (let k = fim; k !== -1; k = de[k]) bruto.unshift(centro(k)); if (bruto.length < 2) return bruto;
      const liso = [bruto[0]]; let i = 0; while (i < bruto.length - 1) { let j = bruto.length - 1; while (j > i + 1 && !reto(bruto[i], bruto[j])) j--; liso.push(bruto[j]); i = j; } // estica o fio
      return liso.slice(1);
    },
  };
}
