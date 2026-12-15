# Gera uma pessoa do RH: corpo esculpido, rosto, cabelo, uniforme, esqueleto e animações.
# Uso: blender -b --python arte3d/pessoa.py -- <pasta temporária> <quem> <rosto|corpo|poses|glb|acessorios>
import sys, os, math, bpy, numpy as np
sys.path.insert(0, 'arte3d')
from mathutils import Vector, noise
import corpo, cena, pessoas, pecas as p
from cena import mat, bsdf
S = sys.argv[sys.argv.index('--') + 1]; QUEM, modo = sys.argv[-2:]; C = pessoas.ficha(QUEM); TEX = os.path.abspath('arte3d/tex')
bpy.ops.wm.read_factory_settings(use_empty=True)
pele, P0, Q, QB, fs, braco = corpo.carregar(S + '/base/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend', C)
def imagem(arq, dados=False): i = bpy.data.images.load(arq, check_existing=True); i.colorspace_settings.name = 'Non-Color' if dados else 'sRGB'; return i
def texturizar(m, cor=None, normal=None, forca=1, vcor=False, tinta=None):
    nt = m.node_tree; b = bsdf(m); base = None
    if cor: t = nt.nodes.new('ShaderNodeTexImage'); t.image = imagem(f'{TEX}/{cor}'); base = t.outputs[0]
    if vcor or tinta:
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
        if vcor: a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Cor'; nt.links.new(a.outputs[0], mx.inputs[7])
        else: mx.inputs[7].default_value = (*tinta, 1)
        if base: nt.links.new(base, mx.inputs[6])
        else: mx.inputs[6].default_value = (1, 1, 1, 1)
        base = mx.outputs[2]
    if base: nt.links.new(base, b.inputs['Base Color'])
    if normal: t = nt.nodes.new('ShaderNodeTexImage'); t.image = imagem(f'{TEX}/{normal}', True); n = nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value = forca; nt.links.new(t.outputs[0], n.inputs[1]); nt.links.new(n.outputs[0], b.inputs['Normal'])
    return m
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
mPele = texturizar(mat('Pele', '#ffffff', .48, 0, .12), vcor=True)
mCamisa = texturizar(mat('Camisa', '#ffffff', .85), 'sarja_cor.png', 'algodao_normal.png', .5, tinta=lin(C['camisa']))
mCalca = texturizar(mat('Calca', '#ffffff', .82), 'sarja_cor.png', 'sarja_normal.png', .7, tinta=lin('#6e3a24'))
mAvental = texturizar(mat('Avental', '#ffffff', .68), 'sarja_cor.png', 'sarja_normal.png', .9, tinta=lin('#7d3f22'))
mCostura = mat('Costura', '#c97a3e', .7); mOuro = mat('Ouro', '#d9a441', .25, 1); mSapato = mat('Sapato', '#4a2417', .28, Coat_Weight=.5); mArmacao = mat('Armacao', '#241611', .18, Coat_Weight=.6)
mFios = texturizar(mat('Fios', '#ffffff', .36), 'fios_cor.png', 'fios_normal.png', .8, vcor=True); mEscuro = mat('Cilios', '#1d120d', .5); mSobr = mat('Sobrancelha', C['sobr'], .7); mBrinco = mat('Brinco', '#d9a441', .25, 1); mBarba = mat('Barba', '#3a251a', .7); mLinha = mat('CiliosBaixo', '#5a3322', .6); mBotao = mat('Botao', '#e9d6b8', .35)
mOlho = texturizar(mat('Olho', '#ffffff', .25, Coat_Weight=.15), 'olho.png'); mLente = mat('Lente', '#000000', .03, Alpha=.03); mLente.surface_render_method = 'BLENDED'; mBoca = mat('BocaInterna', '#5a1f1c', .6)
FSV = [set() for _ in P0]
for f in pele.data.polygons:
    for v in f.vertices: FSV[v].add(int(fs[f.index]))
tem = lambda *k: np.array([bool(q & set(k)) for q in FSV])
cab = []; tronco = []   # peças rígidas da cabeça / peças com pesos copiados do corpo

# ---------- pintura da pele ----------
A = P0.copy(); ax = np.abs(Q[:, 0]); cor = np.tile(lin(C['pele']), (len(Q), 1))
def tinta(c, w): global cor; cor = cor + (np.array(lin(c)) - cor) * np.clip(w, 0, 1)[:, None]
q = np.stack([ax, Q[:, 1], Q[:, 2]], 1)
esc = lambda c, f: '#' + ''.join('%02x' % max(0, min(255, int(int(c[i:i + 2], 16) * f))) for i in (1, 3, 5))
tinta(C['rubor'], .50 * corpo.g(q, (.112 * C['larg'], -.13, 1.205), (.042, .09, .032))); tinta(C['rubor'], .40 * corpo.g(q, (0, -.21, 1.215), .022)); tinta(C['rubor'], .40 * tem(29)); tinta(esc(C['pele'], .90), .45 * tem(28))
p.pintar(pele, cor); pele.data.materials.clear(); pele.data.materials.append(mPele)
for f in pele.data.polygons: f.use_smooth = True
corpo_ref = p.recorte('ref', pele, range(len(pele.data.polygons)), mPele)[0]  # corpo inteiro para pesos e raios
BV = p.bvh([corpo_ref])

exec(open('arte3d/rosto.py', encoding='utf8').read())
if os.environ.get('CARECA') != '1': exec(open('arte3d/cabelos.py', encoding='utf8').read())
else: cabelo = None; mechas = []
if modo != 'rosto': exec(open('arte3d/roupa.py', encoding='utf8').read())
exec(open('arte3d/' + {'rosto': 'confere', 'acessorios': 'acessorios'}.get(modo, 'rig') + '.py', encoding='utf8').read())
