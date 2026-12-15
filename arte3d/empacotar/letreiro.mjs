// letreiro.mjs <glb> <luz.jpg>: as beiradas finas das letras (coladas na parede) passam a usar a luz da frente da letra
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const [,, f, l] = process.argv, d = await io.read(f), { data, info } = await sharp(l).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let n = 0, tot = 0;
for (const no of d.getRoot().listNodes()) { const m = no.getMesh(); if (!m) continue; const W = no.getWorldMatrix();
  for (const p of m.listPrimitives()) { if (!/^Glace/.test(p.getMaterial()?.getName() || '')) continue; const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_1'), letra = [], lado = [];
    for (let i = 0; i < P.getCount(); i++) { const a = P.getElement(i, []), w = [0, 1, 2].map((k) => W[k] * a[0] + W[4 + k] * a[1] + W[8 + k] * a[2] + W[12 + k]); if (w[0] > .06 || w[1] < 1.2 || w[1] > 2.3 || w[2] > -2.3 || w[2] < -5.2) continue; tot++; (Math.abs(N.getElement(i, [])[0]) > .7 ? letra : lado).push([i, w]); }
    for (const [i, w] of lado) { let b = null, m_ = 9; for (const [j, v] of letra) { const q = Math.hypot(w[1] - v[1], w[2] - v[2]); if (q < m_) { m_ = q; b = j; } } if (b !== null) { U.setElement(i, U.getElement(b, [])); n++; } } } }
void data; void info; await io.write(f, d); console.log('beiradas', n, 'de', tot);
