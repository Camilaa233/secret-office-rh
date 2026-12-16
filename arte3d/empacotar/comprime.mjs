import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, simplify, simplifyPrimitive, prune, meshopt, textureCompress, resample, join, flatten } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import { statSync } from 'fs';
const [,, ent, sai, razao = '1', erro = '0.0005', tex = '1024'] = process.argv; await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(ent); const tri = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0);
if (process.env.QUADROS) for (const m of d.getRoot().listMaterials()) { const n = { Foto1: 'cafe', Foto2: 'trigo' }[m.getName().slice(0, 5)], t = m.getBaseColorTexture(); if (n && t) t.setImage(new Uint8Array((await import('fs')).readFileSync(`${process.env.QUADROS}/quadro_${n}.jpg`))).setMimeType('image/jpeg'); }
const a = tri(), K = { keepAttributes: true };
await d.transform(dedup({ keepUniqueNames: true }), weld(), resample());
if (+razao < 1) for (const m of d.getRoot().listMeshes()) if (m.getName() !== 'Pele' && !/Emblema|Olho|Sphere/.test(m.getName())) for (const p of m.listPrimitives()) if (!/^Glace|^Ouro|^Listra|^Xadrez|^Cofre/i.test(p.getMaterial()?.getName() || '')) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: +razao, error: +erro });
await d.transform(prune(K), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+tex, +tex], quality: 86 }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 10 }));
await io.write(sai, d); console.log('triângulos', a, '→', tri(), 'MB', (statSync(sai).size / 1e6).toFixed(2));
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) console.log(m.getName(), p.getMaterial()?.getName(), p.getIndices().getCount() / 3, p.listSemantics().join(), 'morph', p.listTargets().length);
