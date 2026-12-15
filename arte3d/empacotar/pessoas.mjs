// uso: node pessoas.mjs entrada saida fator   — tira texturas (compartilhadas no site) e reduz cada peça
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, prune, meshopt, compactPrimitive } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import { statSync } from 'fs';
const [,, ent, sai, fator = '1'] = process.argv, F = +fator; await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(ent), ALVO = { Pele: [.80, .0008], Cilios: [1, .0002], CiliosBaixo: [1, .0002], Sobrancelha: [.8, .0005], Fios: [.30, .02], Calca: [.2, .0025], Camisa: [.6, .0012], Gola: [1, .0005], Punho: [1, .0005], Avental: [.5, .001], Costura: [.45, .004], Malha: [.22, .003], Meia: [.15, .003], Saia: [.5, .002], Olho: [.5, .001], Sapato: [.3, .003], Bota: [.35, .003], Barba: [.8, .0012] };
function reduz(p, r, e, n) { // considera cor e normal, para não borrar a pintura do rosto nem os fios
  const P = p.getAttribute('POSITION'), C = p.getAttribute('COLOR_0'), N = p.getAttribute('NORMAL'), q = P.getCount(), pos = new Float32Array(q * 3), at = new Float32Array(q * 6), v = [];
  for (let i = 0; i < q; i++) { P.getElement(i, v); pos.set(v.slice(0, 3), i * 3); N.getElement(i, v); at.set(v.slice(0, 3), i * 6); if (C) { C.getElement(i, v); at.set(v.slice(0, 3).map((x) => Math.sqrt(x)), i * 6 + 3); } }
  const trava = n === 'Pele' ? new Uint8Array(q) : null; if (trava) for (let i = 0; i < q; i++) { const X = Math.abs(pos[i * 3]), Y = pos[i * 3 + 1], Z = pos[i * 3 + 2]; trava[i] = Z > .09 && ((Math.abs(X - .077) < .058 && Math.abs(Y - 1.285) < .052) || (X < .085 && Math.abs(Y - 1.175) < .032)) ? 1 : 0; }
  const ix = new Uint32Array(p.getIndices().getArray()), wc = n === 'Pele' ? 1.6 : .15, wn = n === 'Pele' ? .25 : .02; const [res] = MeshoptSimplifier.simplifyWithAttributes(ix, pos, 3, at, 6, [wn, wn, wn, wc, wc, wc], trava, Math.floor(ix.length * r / 3) * 3, e, []);
  p.setIndices(d.createAccessor().setType('SCALAR').setArray(res).setBuffer(d.getRoot().listBuffers()[0])); compactPrimitive(p);
}
await d.transform(weld()); let a = 0, b = 0;
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const n = p.getMaterial()?.getName().replace(/\.\d+$/, ''); p.getMaterial()?.setName(n); let [r, e] = ALVO[n] || [.6, .003]; const t = p.getIndices().getCount() / 3; a += t;
  if (n === 'Fios') r = Math.min(r, (t > 62000 ? 62000 : 20000) / t); r *= F < 1 && n === 'Fios' && t > 62000 ? .80 : F < 1 && n === 'Fios' ? .62 : F; if (F < 1) e *= n === 'Fios' ? 1.5 : 2.5; if (t > 300) reduz(p, Math.min(1, r), e, n); const t2 = p.getIndices().getCount() / 3; b += t2; if (F === 1 && process.env.V) console.log(n, t, '→', t2);
}
for (const t of d.getRoot().listTextures()) t.dispose();
await d.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeTexcoord: 14, quantizeNormal: 10 }));
await io.write(sai, d); console.log(sai.split(/[\\/]/).pop(), a, '→', b, (statSync(sai).size / 1e6).toFixed(2), 'MB');
