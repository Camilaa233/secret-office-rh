// Já executado: usa o corredor e as cenas da marca amigo-secreto-v9 (o corredor de hoje não tem mais essas portas). A luz delas ficou em luz-portas-v7.jpg.
// portas.mjs <pasta assets/v7>: copia as duas portas do fim do corredor (com a luz já assada) para usar no RH, e separa o trenzinho das outras cenas.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { prune, weld, meshopt } from '@gltf-transform/functions'; import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready; const A = process.argv[2], io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const fim = (d) => d.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeTexcoord: 16, quantizeNormal: 10 }));
{
  const d = await io.read(A + '/sala-corredor-v7.glb'), raiz = d.getRoot(), cena = raiz.listScenes()[0], buf = raiz.listBuffers()[0], velhos = raiz.listNodes();
  for (const [nome, cx] of [['porta_administrativo', 1.05], ['porta_recepcao', 2.2]]) {
    const malha = d.createMesh(nome); let n = 0;
    for (const no of velhos) { const W = no.getWorldMatrix(); for (const p of no.getMesh()?.listPrimitives() || []) {
      const mat = p.getMaterial(); if (/^(Piso|Teto|Parede|Rodape|Aletas|Lampada|Laminado|Achado|Setas|Tapete|Luzinha|Glace)/.test(mat.getName())) continue;
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U0 = p.getAttribute('TEXCOORD_0'), U1 = p.getAttribute('TEXCOORD_1'), I = p.getIndices(), mapa = new Map(), pos = [], nor = [], u0 = [], u1 = [], idx = [], e = [];
      const mundo = (i) => { P.getElement(i, e); return [0, 1, 2].map((k) => W[k] * e[0] + W[4 + k] * e[1] + W[8 + k] * e[2] + W[12 + k]); };
      for (let t = 0; t < I.getCount(); t += 3) { const v = [0, 1, 2].map((k) => I.getScalar(t + k)), w = v.map(mundo); if (!w.every((q) => Math.abs(q[0] - cx) < .5 && q[2] < -7.3 && q[1] < 2.2)) continue;
        v.forEach((i, k) => { if (!mapa.has(i)) { mapa.set(i, mapa.size); pos.push(w[k][0] - cx, w[k][1], w[k][2] + 7.6); nor.push(...N.getElement(i, [])); u0.push(...(U0 ? U0.getElement(i, []) : [0, 0])); u1.push(...U1.getElement(i, [])); } idx.push(mapa.get(i)); }); }
      if (!idx.length) continue; n += idx.length / 3; const acc = (a, t, T = Float32Array) => d.createAccessor().setArray(new T(a)).setType(t).setBuffer(buf);
      malha.addPrimitive(d.createPrimitive().setMaterial(mat).setIndices(acc(idx, 'SCALAR', Uint32Array)).setAttribute('POSITION', acc(pos, 'VEC3')).setAttribute('NORMAL', acc(nor, 'VEC3')).setAttribute('TEXCOORD_0', acc(u0, 'VEC2')).setAttribute('TEXCOORD_1', acc(u1, 'VEC2')));
    } }
    cena.addChild(d.createNode(nome).setMesh(malha)); console.log(nome, n, 'triângulos');
  }
  for (const no of velhos) no.dispose(); for (const m of raiz.listMeshes()) if (!m.getName().startsWith('porta_')) m.dispose();
  await fim(d); await io.write(A + '/portas-v7.glb', d);
}
{ const d = await io.read(A + '/cenas-v7.glb'); for (const no of d.getRoot().listNodes()) if (!no.getName().startsWith('trem_') && !no.getParentNode()) no.dispose(); await fim(d); await io.write(A + '/trem-v7.glb', d); }
