// Rabiscos na parede e nas lousas. Um traço = { c: cor ('' = borracha), e: espessura, p: [x, y, x, y...] }, em milímetros, a partir do canto de baixo à esquerda.
import * as THREE from 'three';

const MAX_TRACOS = 500, MAX_PONTOS = 24000; // por superfície
/** Só aceita traços que fazem sentido. */
export function conferirTracos(lista) {
  if (!Array.isArray(lista)) return []; const r = []; let n = 0;
  for (const t of lista.slice(-MAX_TRACOS)) { if (!t || !Array.isArray(t.p) || t.p.length < 2 || !(t.c === '' || /^#[0-9a-f]{6}$/.test(t.c)) || !(t.e > 0 && t.e < 400) || !t.p.every(Number.isFinite)) continue; n += t.p.length / 2; if (n > MAX_PONTOS) break; r.push({ c: t.c, e: t.e, p: t.p.slice(0, t.p.length & ~1) }); }
  return r;
}
export const cheio = (lista) => lista.length >= MAX_TRACOS || lista.reduce((n, t) => n + t.p.length / 2, 0) > MAX_PONTOS;

/** Folha transparente de w × h metros onde se desenha. vao = [x0, y0, x1, y1] que nunca recebe tinta (a porta). */
export function criarFolha(w, h, fraco, vao = null) {
  const geo = new THREE.PlaneGeometry(w, h), mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, visible: false }), malha = new THREE.Mesh(geo, mat); malha.renderOrder = 3; malha.userData.vazio = true;
  let x = null, tex = null, ppm = 0, chave = '[]';
  function preparar() { if (x) return; const N = fraco ? 1024 : 2048; ppm = Math.min(N / Math.max(w, h), 1100); const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * ppm), height: Math.round(h * ppm) }); x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; mat.map = tex; mat.needsUpdate = true; }
  function traco(t, de = 0) {
    const k = ppm / 1000, p = t.p, H = h * 1000; x.globalCompositeOperation = t.c ? 'source-over' : 'destination-out'; x.strokeStyle = x.fillStyle = t.c || '#000'; x.lineWidth = t.e * k; x.beginPath();
    if (p.length === 2) { x.arc(p[0] * k, (H - p[1]) * k, t.e * k / 2, 0, 7); x.fill(); return; }
    const i0 = Math.max(0, de - 4) & ~1; x.moveTo(p[i0] * k, (H - p[i0 + 1]) * k); for (let i = i0 + 2; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i] * k, (H - p[i + 1]) * k, (p[i] + p[i + 2]) / 2 * k, (H - (p[i + 1] + p[i + 3]) / 2) * k); x.lineTo(p[p.length - 2] * k, (H - p[p.length - 1]) * k); x.stroke();
  }
  const acabar = () => { x.globalCompositeOperation = 'source-over'; if (vao) x.clearRect(vao[0] * ppm, (h - vao[3]) * ppm, (vao[2] - vao[0]) * ppm, (vao[3] - vao[1]) * ppm); tex.needsUpdate = true; };
  return {
    malha, w, h,
    /** Refaz o desenho inteiro quando a lista mudou. */
    desenhar(lista = []) { const c = JSON.stringify(lista); if (c === chave) return; chave = c; mat.visible = lista.length > 0; if (!lista.length && !x) return; preparar(); x.clearRect(0, 0, x.canvas.width, x.canvas.height); for (const t of lista) traco(t); acabar(); },
    /** Acrescenta só o pedaço novo do traço que está sendo feito. */
    continuar(t, de) { preparar(); mat.visible = true; traco(t, de); acabar(); chave = ''; },
    claridade(r, g, b) { mat.color.setRGB(r, g, b); },
    descartar() { geo.dispose(); mat.dispose(); tex?.dispose(); },
  };
}
