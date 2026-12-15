import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import { statSync } from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const f of process.argv.slice(2)) {
  const d = await io.read(f); let n = 0; const nomes = new Set(d.getRoot().listNodes().filter((x) => x.getMesh() && /Olho/.test(x.getName() + x.getMesh().getName() + x.getMesh().listPrimitives()[0].getMaterial()?.getName())).map((x) => x.getMesh())); const antes = statSync(f).size;
  for (const m of d.getRoot().listMeshes()) if (nomes.has(m)) for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), q = [], u = [], fr = [];
    for (let i = 0; i < P.getCount(); i++) { q.push(P.getElement(i, [])); u.push(U.getElement(i, [])); fr.push(!(Math.abs(u[i][0] - .02) < .004 && Math.abs(u[i][1] - .5) < .004)); }
    const eixo = (k, c) => { let sx = 0, sy = 0, sxx = 0, sxy = 0, N = 0; q.forEach((a, i) => { if (!fr[i]) return; N++; sx += a[k]; sy += u[i][c]; sxx += a[k] * a[k]; sxy += a[k] * u[i][c]; }); const b = (N * sxy - sx * sy) / (N * sxx - sx * sx); return [b, (sy - b * sx) / N]; };
    const [bu, cu] = eixo(0, 0), [bv, cv] = eixo(1, 1);
    q.forEach((a, i) => { let x = bu * a[0] + cu - .5, y = bv * a[1] + cv - .5; if (!fr[i]) { const l = Math.hypot(x, y) || 1e-6, k = .46 / l; x = l < 1e-4 ? .46 : x * k; y *= k; n++; } else { x = u[i][0] - .5; y = u[i][1] - .5; } U.setElement(i, [Math.min(.98, Math.max(.02, x + .5)), Math.min(.98, Math.max(.02, y + .5))]); });
  }
  if (n) await io.write(f, d); console.log(f.split('/').pop(), n, (antes / 1e6).toFixed(2), (statSync(f).size / 1e6).toFixed(2));
}
