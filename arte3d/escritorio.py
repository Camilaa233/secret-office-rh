# Escritório do RH reconstruído a partir das fotos reais (IMG_0487 / IMG_0488). 1 unidade = 1 metro.
# Eixos: x = largura (0 = parede do quadro), y = profundidade (0 = mesa da entrada, 8,2 = parede das janelas), z = altura.
import sys, os, math, bpy, numpy as np, glob
sys.path.insert(0, 'arte3d')
from mathutils import Vector
import cena, pecas as p
from cena import mat, bsdf
S = sys.argv[sys.argv.index('--') + 1]; MODO = sys.argv[-1]; TEX = os.path.abspath('arte3d/tex'); L = np.linspace
bpy.ops.wm.read_factory_settings(use_empty=True)
LX, LY, ALT = 5.5, 8.2, 2.62
def img(arq, dados=False): i = bpy.data.images.load(arq if os.path.isabs(arq) else f'{TEX}/{arq}', check_existing=True); i.colorspace_settings.name = 'Non-Color' if dados else 'sRGB'; return i
def com_tex(m, cor=None, rug=None, emis=None, forca=1):
    nt = m.node_tree; b = bsdf(m)
    if cor: t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(cor); nt.links.new(t.outputs[0], b.inputs['Base Color'])
    if rug: t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(rug, True); nt.links.new(t.outputs[0], b.inputs['Roughness'])
    if emis: t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(emis); nt.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = forca
    return m
M = dict(parede=mat('Parede', '#f1ebe1', .9), teto=mat('Teto', '#f3eee6', .95), piso=com_tex(mat('Piso', '#c0904f', .28), 'piso.jpg', 'piso_rug.jpg'), branco=mat('Laminado', '#efebe3', .42), cinza=mat('LaminadoCinza', '#d3d0ca', .45), rodape=mat('Rodape', '#f5f1ea', .5), trilho=mat('Madeira', '#5d3220', .45),
  preto=mat('PlasticoPreto', '#17181a', .42), fosco=mat('PretoFosco', '#202124', .75), tecido=mat('TecidoPreto', '#1d1e21', .95), cromo=mat('Metal', '#b9bcc0', .28, 1), persiana=mat('Persiana', '#1b1c1e', .38), gelo=mat('PlasticoGelo', '#e6e2d8', .5), caixa=mat('Papelao', '#a67c4e', .9), papel=mat('Papel', '#f6f3ec', .85), verm=mat('PastaVermelha', '#b3261e', .5),
  quadro=com_tex(mat('Quadro', '#fff', .6), 'quadro.jpg') if 0 else com_tex(mat('Quadro', '#ffffff', .6), 'quadro.jpg'), foto1=com_tex(mat('Foto1', '#ffffff', .5), 'foto1.jpg'), foto2=com_tex(mat('Foto2', '#ffffff', .5), 'foto2.jpg'), moldura=mat('Moldura', '#b9a274', .4, .4), verde=mat('FitaVerde', '#1c6b34', .5), creme=mat('Porcelana', '#f4ecdf', .2), marrom=mat('Couro', '#6a3a22', .55), laranja=mat('Laranja', '#e0742c', .4), cabo=mat('Cabo', '#151515', .6), agua=mat('Garrafa', '#dfeaea', .08, Alpha=.38), amarelo=mat('CaboChave', '#d9b565', .5), pinha=mat('Pinha', '#6b4a30', .9), pinheiro=mat('Pinheiro', '#35563a', .9), ouro=mat('Dourado', '#d9a441', .25, 1), rosa=mat('Rosa', '#e0447c', .4),
  fora=com_tex(mat('Fora', '#000000', 1), emis='fora.jpg', forca=3.2), tubo=mat('Lampada', '#fff6e4', .5), aluminio=mat('Aletas', '#e9e6df', .22, .85))
b = bsdf(M['tubo']); b.inputs['Emission Color'].default_value = (1, .94, .84, 1); b.inputs['Emission Strength'].default_value = 7
for k in (1, 2, 3): M[f'tela{k}'] = com_tex(mat(f'Tela{k}', '#050505', .25), emis=f'tela{k}.jpg', forca=1.0)
G = {}; grupo = 'sala'
def add(o): G.setdefault(grupo, []).append(o); return o
def cx(x, y, z, w, d, h, m, r=.004, rot=0, seg=2):  # caixa com quinas arredondadas; (x, y, z) = centro da base
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if r: bv = o.modifiers.new('b', 'BEVEL'); bv.width = min(r, w / 2.1, d / 2.1, h / 2.1); bv.segments = seg; p.aplicar(o)
    uv = o.data.uv_layers.active
    for f in o.data.polygons:
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in f.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = ((v.y, v.z), (v.x, v.z), (v.x, v.y))[a]
    for f in o.data.polygons: f.use_smooth = False
    o.data.materials.append(M[m]); o.rotation_euler = (0, 0, math.radians(rot)); o.location = (x, y, z + h / 2); return add(o)
def cil(x, y, z, r, h, m, seg=24, r2=None, bis=.003): # torno simples com quina suave
    r2 = r if r2 is None else r2; a = L(0, 2 * np.pi, seg, endpoint=False); pr = ((.0001, 0), (r - bis, 0), (r, bis), (r2, h - bis), (r2 - bis, h), (.0001, h)); return add(p.grade('c', [[(x + math.cos(g) * q, y + math.sin(g) * q, z + t) for g in a] for q, t in pr], M[m], True, 1))
def torno(x, y, z, pr, m, seg=28): a = L(0, 2 * np.pi, seg, endpoint=False); return add(p.grade('t', [[(x + math.cos(g) * q, y + math.sin(g) * q, z + t) for g in a] for q, t in pr], M[m], True, 1))
def tb(P, r, m, lados=8, n=None, **k): return add(p.tubo('tb', p.curva(P, n or max(8, len(P) * 5)), r, M[m], lados, **k))
def plano(P4, m):  # cantos: inf-esq, inf-dir, sup-dir, sup-esq
    return add(p.obj('pl', P4, [(0, 1, 2, 3)], M[m], [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False))
def girado(ini, x, y, ang, z=0):  # gira e posiciona tudo que foi criado desde "ini" (modelado na origem)
    R = __import__('mathutils').Matrix.Translation((x, y, z)) @ __import__('mathutils').Matrix.Rotation(math.radians(ang), 4, 'Z')
    for o in G[grupo][ini:]: o.matrix_world = R @ o.matrix_basis
def marca(): return len(G.setdefault(grupo, []))

# ---------- arquitetura ----------
e = .707; q = np.array([(-.3, -1.6), (LX + .3, -1.6), (LX + .3, LY), (-.3, LY)]); piso = add(p.obj('Piso', [(*a, 0) for a in q], [(0, 1, 2, 3)], M['piso'], [((a[0] * e - a[1] * e) / 2.4, (a[0] * e + a[1] * e) / 1.36) for a in q], liso=False))
LUM = ((1.35, 4.55, 1.2, .62, 4, 3), (4.35, 4.55, 1.2, .62, 4, 3), (1.75, 6.75, 1.2, .62, 4, 3), (4.0, 6.75, 1.2, .62, 4, 3), (3.1, 1.2, 1.25, 1.25, 4, 4))
gx = sorted({-.3, LX + .3, *[a[0] + s * a[2] / 2 for a in LUM for s in (-1, 1)]}); gy = sorted({-1.6, LY, *[a[1] + s * a[3] / 2 for a in LUM for s in (-1, 1)]}); V = [(x, y, ALT) for x in gx for y in gy]; F = []; ng = len(gy)
for x0, x1 in zip(gx, gx[1:]):
    for y0, y1 in zip(gy, gy[1:]):  # teto com os vãos reais das luminárias embutidas
        if not any(abs((x0 + x1) / 2 - a[0]) < a[2] / 2 and abs((y0 + y1) / 2 - a[1]) < a[3] / 2 for a in LUM): a, c, b_, d = gx.index(x0) * ng, gx.index(x1) * ng, gy.index(y0), gy.index(y1); F.append((a + b_, a + d, c + d, c + b_))
teto = add(p.obj('Teto', V, F, M['teto'], [(v[0], v[1]) for v in V], liso=False))
JAN = [(1.12, 2.20), (2.98, 3.98)]; Z0, Z1 = 1.12, 2.50
wx = [0, *JAN[0], *JAN[1], LX]; wz = [0, Z0, Z1, ALT]; V = [(x, LY, z) for x in wx for z in wz]  # parede única com os dois vãos
add(p.obj('P', V, [(i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k) for i in range(5) for k in range(3) if not (k == 1 and i in (1, 3))], M['parede'], [(v[0], v[2]) for v in V], liso=False))
add(p.obj('P', [(0, -1.6, 0), (0, LY, 0), (0, LY, ALT), (0, -1.6, ALT)], [(0, 1, 2, 3)], M['parede'], [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False))
add(p.obj('P', [(LX, LY, 0), (LX, 2.45, 0), (LX, 2.45, ALT), (LX, LY, ALT)], [(0, 1, 2, 3)], M['parede'], [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False))
cx(5.15, .42, 0, .90, 4.04, ALT, 'parede', .002); cx(4.685, 2.415, 0, .05, .07, ALT, 'trilho', .004)  # parede da direita e guarnição de madeira
add(p.obj('P', [(LX, -1.6, 0), (0, -1.6, 0), (0, -1.6, ALT), (LX, -1.6, ALT)], [(0, 1, 2, 3)], M['parede'], [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False))
for x, y, w, d in ((.007, 3.3, .014, 9.8), (LX - .007, 5.33, .014, 5.75), (LX / 2, LY - .007, LX, .014), (4.693, .42, .014, 4.0)): cx(x, y, 0, w, d, .075, 'rodape', .004)
for x in (2.86,): # tampas de tomada no piso
    for k in range(3): cx(x + k * .015, 4.25 + k * .13, 0, .13, .075, .006, 'cromo', .002)
tb([(4.62, 2.5, .004), (4.36, 4.6, .004), (4.2, 7.4, .004)], .006, 'cromo', 6, 12)
grupo = 'fundo'
# janelas: vão, folhagem e persiana preta lâmina por lâmina
for a, c in JAN:
    for P4 in ([(a, LY, Z0), (a, LY + .16, Z0), (a, LY + .16, Z1), (a, LY, Z1)], [(c, LY + .16, Z0), (c, LY, Z0), (c, LY, Z1), (c, LY + .16, Z1)], [(a, LY, Z0), (c, LY, Z0), (c, LY + .16, Z0), (a, LY + .16, Z0)], [(a, LY + .16, Z1), (c, LY + .16, Z1), (c, LY, Z1), (a, LY, Z1)]): plano(P4, 'rodape')
    for x, w in ((a + .02, .04), (c - .02, .04), ((a + c) / 2, .035)): cx(x, LY + .13, Z0, w, .035, Z1 - Z0, 'fosco', .003)
    cx((a + c) / 2, LY + .13, Z0, c - a, .035, .045, 'fosco', .003); cx((a + c) / 2, LY + .13, 1.80, c - a, .03, .035, 'fosco', .003)
    plano([(a - .05, LY + .3, Z0 - .05), (c + .05, LY + .3, Z0 - .05), (c + .05, LY + .3, Z1 + .05), (a - .05, LY + .3, Z1 + .05)], 'fora')
    cx((a + c) / 2, LY + .05, Z1 - .035, c - a - .02, .04, .035, 'persiana', .003); n = 44
    for k in range(n):
        z = Z0 + .035 + (Z1 - .05 - Z0 - .035) * k / (n - 1); ang = math.radians(-42 if k > 4 else -14); w2 = .0165; x0, x1 = a + .012, c - .012; dy, dz = math.cos(ang) * w2, math.sin(ang) * w2
        add(p.obj('l', [(x0, LY + .05 - dy, z + dz), (x1, LY + .05 - dy, z + dz), (x1, LY + .05, z + .0022), (x0, LY + .05, z + .0022), (x1, LY + .05 + dy, z - dz), (x0, LY + .05 + dy, z - dz), (x0, LY + .05 - dy, z + dz - .0012), (x1, LY + .05 - dy, z + dz - .0012), (x1, LY + .05 + dy, z - dz - .0012), (x0, LY + .05 + dy, z - dz - .0012)], [(0, 1, 2, 3), (3, 2, 4, 5), (7, 6, 9, 8), (6, 7, 1, 0), (5, 4, 8, 9)], M['persiana'], liso=False))
    for x in (a + .18, c - .18, (a + c) / 2): tb([(x, LY + .034, Z0 + .03), (x, LY + .034, Z1 - .03)], .0016, 'fosco', 5, 3)
    tb([(a + .07, LY + .02, Z1 - .04), (a + .075, LY + .018, 1.75), (a + .07, LY + .02, 1.50)], .002, 'fosco', 5)
# ar-condicionado de janela
for x in (.50, 5.02):
    z = 1.60; cx(x, LY - .02, z - .06, .72, .04, .56, 'gelo', .006); cx(x - .0, LY - .11, z, .60, .20, .44, 'gelo', .018, 0, 3)
    for k in range(15): cx(x - .06, LY - .213, z + .05 + k * .0235, .40, .008, .011, 'branco', .002)
    for k in range(9): cx(x + .185 + k * .010, LY - .212, z + .16, .004, .008, .24, 'fosco', .0008)
    cx(x - .06, LY - .209, z + .04, .42, .004, .37, 'fosco', .001); cx(x + .225, LY - .209, z + .15, .105, .004, .26, 'branco', .001)
    for k in (0, 1): o = cil(0, 0, 0, .019, .018, 'branco'); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x + .20 + k * .05, LY - .208, z + .085)
    cx(x + .18, LY - .012, 1.33, .085, .02, .06, 'gelo', .003); tb([(x + .22, LY - .03, 1.60), (x + .25, LY - .03, 1.47), (x + .20, LY - .03, 1.42), (x + .19, LY - .03, 1.37)], .005, 'gelo', 6)
for x, s in ((.10, 1), (LX - .10, -1)): cx(x, LY - .08, 2.42, .05, .05, .07, 'branco', .01); o = cil(0, 0, 0, .026, .10, 'fosco'); o.rotation_euler = (math.radians(70), 0, math.radians(-40 * s)); o.location = (x, LY - .09, 2.42)
# armários baixos, multifuncional, impressora, pastas
for x in (2.56, 3.46):
    cx(x, LY - .25, 0, .88, .46, .05, 'fosco', .002); cx(x, LY - .25, .05, .88, .46, .80, 'cinza', .004); cx(x, LY - .255, .85, .90, .49, .028, 'cinza', .005)
    for k in (-1, 1): cx(x + k * .218, LY - .489, .065, .428, .018, .77, 'cinza', .004); cx(x + k * .035, LY - .512, .62, .012, .022, .12, 'cromo', .004)
def multifuncional(x, y, z):
    cx(x, y, z, .46, .42, .13, 'gelo', .012, 0, 3); cx(x, y - .215, z + .03, .38, .012, .06, 'cinza', .003); cx(x, y, z + .135, .46, .42, .10, 'gelo', .012, 0, 3); cx(x, y - .16, z + .16, .34, .12, .045, 'fosco', .004); cx(x - .0, y + .01, z + .24, .50, .44, .055, 'fosco', .012, 0, 3); cx(x, y + .02, z + .30, .49, .40, .05, 'gelo', .016, 0, 3); cx(x - .03, y + .05, z + .352, .36, .26, .05, 'gelo', .018, 0, 3); o = cx(x + .0, y - .235, z + .225, .40, .09, .022, 'fosco', .006); o.rotation_euler = (math.radians(24), 0, 0); cx(x + .1, y - .24, z + .25, .12, .05, .004, 'laranja', .001)
    for k in range(5): cx(x - .02, y + .06, z + .403 + k * .0022, .21, .28, .0016, 'papel', 0, k * 1.5)
multifuncional(3.24, LY - .26, .878)
cx(2.40, LY - .27, .878, .40, .30, .14, 'gelo', .02, 0, 3); cx(2.40, LY - .27, 1.02, .36, .25, .012, 'fosco', .004); cx(2.40, LY - .425, .90, .30, .02, .05, 'fosco', .004)
for k in range(5): cx(3.71 + .006 * (k % 2), LY - .27, .878 + k * .035, .33, .27, .032, 'verm' if k != 2 else 'papel', .004, (k % 3 - 1) * 2)
for k in range(3): cx(3.50, LY - .30, .878 + k * .03, .16, .25, .027, 'papel' if k % 2 else 'verm', .003, 4 - k * 3)
for k in range(3): cx(4.10, LY - .22, k * .262, .34, .36, .25, 'caixa', .004, k * 2 - 2); cx(4.10, LY - .402, .10 + k * .262, .05, .004, .05, 'papel', 0, k * 2 - 2)
# luzinhas discretas e enfeites de mesa do Natal
for k in range(7): torno(2.72 + k * .045, LY - .36 + .02 * (k % 2), .878, ((.0001, 0), (.016, .002), (.011, .03), (.016, .045), (.0001, .06)), ('ouro', 'verm', 'pinheiro')[k % 3], 12)
# ---------- quadros ----------
grupo = 'paredes'
def quadro(y0, y1, z0, z1, x, s, m, b, mol, e=.035):  # s = +1 parede esquerda
    f = x + s * e; plano([(f - s * .004, y0 + b, z0 + b), (f - s * .004, y1 - b, z0 + b), (f - s * .004, y1 - b, z1 - b), (f - s * .004, y0 + b, z1 - b)] if s > 0 else [(f + .004, y1 - b, z0 + b), (f + .004, y0 + b, z0 + b), (f + .004, y0 + b, z1 - b), (f + .004, y1 - b, z1 - b)], m)
    for yy, zz, d, h in (((y0 + y1) / 2, z0, y1 - y0, b), ((y0 + y1) / 2, z1 - b, y1 - y0, b), (y0 + b / 2, z0, b, z1 - z0), (y1 - b / 2, z0, b, z1 - z0)): cx(x + s * e / 2, yy, zz, e, d, h, mol, .003)
quadro(4.75, 7.15, .62, 2.30, 0, 1, 'quadro', .028, 'moldura', .05)
def retrato(y, w, h, z, m): quadro(y - w / 2, y + w / 2, z, z + h, LX, -1, m, .022, 'fosco', .03)
retrato(6.55, .44, .56, 1.50, 'foto1'); retrato(5.62, .60, .60, 1.50, 'foto2')
cx(.008, 3.3, 1.12, .016, .08, .12, 'branco', .003)
# ---------- teto ----------
grupo = 'teto'; lamp = []
def luminaria(x, y, w, d, nx, ny):
    for x_, y_, w_, d_ in ((x - w / 2 - .012, y, .024, d + .048), (x + w / 2 + .012, y, .024, d + .048), (x, y - d / 2 - .012, w, .024), (x, y + d / 2 + .012, w, .024)): cx(x_, y_, ALT - .006, w_, d_, .10, 'branco', .002)
    cx(x, y, ALT + .085, w + .05, d + .05, .01, 'branco', 0)
    for k in range(nx): xx = x - w / 2 + w * (k + .5) / nx; o = add(p.tubo('lamp', [(xx, y - d / 2 + .03, ALT + .055), (xx, y, ALT + .055), (xx, y + d / 2 - .03, ALT + .055)], .011, M['tubo'], 10))
    for k in range(nx + 1): cx(x - w / 2 + w * k / nx, y, ALT - .002, .005, d, .052, 'aluminio', 0)
    for k in range(ny + 1): cx(x, y - d / 2 + d * k / ny, ALT - .002, w, .004, .046, 'aluminio', 0)
    lamp.append((x, y, w, d))
for a in LUM: luminaria(*a)
cx(2.75, 4.05, ALT - .035, .42, .12, .035, 'branco', .008); cil(3.25, 5.55, ALT - .035, .045, .035, 'branco', 24); cil(3.7, 4.1, ALT - .012, .05, .012, 'branco', 24)
for x, y, w, d in ((3.35, 4.75, .62, .012), (3.35, 5.25, .62, .012), (3.04, 5.0, .012, .5), (3.66, 5.0, .012, .5)): cx(x, y, ALT - .006, w, d, .006, 'cinza', 0)

# ---------- mobiliário ----------
def almofada(w, d, h, curv=0, n=4.0, res=20):  # superelipse acolchoada
    V = []; 
    for j in range(res + 1):
        f = -math.pi / 2 + math.pi * j / res
        ln = []
        for i in range(2 * res): a = 2 * math.pi * i / (2 * res); c = lambda v, e: math.copysign(abs(v) ** (2 / e), v); x = c(math.cos(f), 2.6) * c(math.cos(a), n) * w / 2; y = c(math.cos(f), 2.6) * c(math.sin(a), n) * d / 2; ln.append((x, y, c(math.sin(f), 2.4) * h / 2 + curv * (x / (w / 2)) ** 2))
        V.append(ln)
    return add(p.grade('alm', V, M['tecido'], True, 1))
def cadeira(x, y, ang, bracos=False):  # cadeira operacional preta das fotos; de frente para +y
    i = marca(); a = almofada(.47, .46, .085, .0); a.location = (0, 0, .475); cx(0, 0, .405, .30, .28, .03, 'preto', .01)
    e = almofada(.42, .40, .075, .035, 3.2); e.rotation_euler = (math.radians(96), 0, 0); e.location = (0, -.235, .83); 
    o = add(p.tubo('h', p.curva([(0, -.10, .405), (0, -.25, .40), (0, -.295, .50), (0, -.285, .80)], 20), .026, M['preto'], 8, achat=.35, cima=np.tile([0, 1, .3], (20, 1))))
    cil(0, 0, .20, .025, .21, 'cromo', 18); torno(0, 0, .08, ((.0001, 0), (.034, 0), (.036, .14), (.030, .155), (.0001, .155)), 'preto', 18); cx(.16, .0, .39, .16, .014, .012, 'preto', .004)
    for k in range(5):
        g = 2 * math.pi * k / 5 + .3; c, s_ = math.cos(g), math.sin(g); add(p.tubo('p', p.curva([(c * .02, s_ * .02, .125), (c * .16, s_ * .16, .115), (c * .285, s_ * .285, .082)], 10), L(.026, .016, 10), M['preto'], 8, achat=.75))
        for t in (-1, 1): r_ = cil(0, 0, -.009, .027, .018, 'fosco', 16); r_.rotation_euler = (0, math.radians(90), g + .8); r_.location = (c * .285 - math.sin(g + .8) * 0 + math.cos(g + .8) * t * .016, s_ * .285 + math.sin(g + .8) * t * .016, .027)
        cil(c * .285, s_ * .285, .045, .011, .03, 'preto', 10)
    if bracos:
        for t in (-1, 1): tb([(t * .20, -.02, .42), (t * .285, -.02, .43), (t * .29, -.03, .56), (t * .285, -.02, .665)], .014, 'preto', 8); cx(t * .285, .01, .665, .055, .24, .028, 'preto', .012)
    girado(i, x, y, ang)
def monitor(x, y, z, ang, t, braco=False, w=.53):  # tela voltada para -y
    i = marca(); h = w * .5625; zc = .40 if not braco else .42
    cx(0, 0, zc - h / 2 - .012, w + .018, .028, h + .026, 'preto', .006); cx(0, .022, zc - h / 4, w * .5, .03, h * .5, 'fosco', .010); plano([(-w / 2, -.0146, zc - h / 2), (w / 2, -.0146, zc - h / 2), (w / 2, -.0146, zc + h / 2), (-w / 2, -.0146, zc + h / 2)], t)
    if braco: tb([(0, .04, zc), (.02, .10, zc - .02), (.06, .17, zc - .04)], .016, 'preto', 8); tb([(.06, .17, zc - .04), (.14, .20, zc - .14), (.19, .20, zc - .26)], .020, 'preto', 8, 14); cil(.19, .20, 0, .018, zc - .24, 'preto', 14); cx(.19, .20, 0, .09, .09, .018, 'preto', .005)
    else: cx(0, .035, .03, .06, .022, zc - .06, 'preto', .006); cx(0, .02, 0, .24, .19, .012, 'preto', .006)
    girado(i, x, y, ang, z)
def teclado(x, y, z, ang, fino=False):
    i = marca(); cx(0, 0, 0, .44, .135, .014, 'preto', .005)
    for r_ in range(5):
        n = 21 if fino else 14; pas = .42 / n
        for k in range(n):
            if r_ == 0 and 4 <= k <= 9: 
                if k == 4: cx(-.21 + pas * 7, -.052, .013, pas * 5.6, .019, .007, 'fosco', .0015, 0, 1)
                continue
            cx(-.21 + pas * (k + .5), -.052 + r_ * .0255, .013, pas * .84, .020, .007, 'fosco', .0015 if fino else 0, 0, 1)
    m = almofada(.058, .10, .032, 0, 2.4, 10); m.data.materials[0] = M['preto']; m.location = (.29, .0, .014); girado(i, x, y, ang, z)
def notebook(x, y, z, ang):
    i = marca(); cx(0, 0, 0, .35, .24, .017, 'preto', .005); 
    for r_ in range(5):
        for k in range(13): cx(-.148 + k * .0247, -.03 + r_ * .022, .0165, .021, .018, .002, 'fosco', 0)
    cx(0, -.08, .0165, .10, .055, .001, 'fosco', 0); j = marca(); cx(0, 0, 0, .35, .010, .225, 'preto', .004); plano([(-.165, -.0054, .014), (.165, -.0054, .014), (.165, -.0054, .212), (-.165, -.0054, .212)], 'tela2')
    R = __import__('mathutils').Matrix.Translation((0, .118, .016)) @ __import__('mathutils').Matrix.Rotation(math.radians(-16), 4, 'X')
    for o in G[grupo][j:]: o.matrix_world = R @ o.matrix_basis; bpy.context.view_layer.update()
    for o in G[grupo][j:]: o.matrix_basis = o.matrix_world.copy()
    girado(i, x, y, ang, z)
def caneca(x, y, z, m='creme'): torno(x, y, z, ((.0001, .004), (.034, 0), (.040, .006), (.041, .092), (.0385, .094), (.037, .088), (.036, .012), (.0001, .010)), m); tb([(x + .038, y, z + .074), (x + .066, y, z + .072), (x + .068, y, z + .036), (x + .037, y, z + .022)], .0055, m, 8)
def porta_lapis(x, y, z):
    torno(x, y, z, ((.0001, .003), (.036, 0), (.038, .004), (.038, .10), (.035, .10), (.034, .006), (.0001, .006)), 'fosco')
    for k, m in enumerate(('amarelo', 'laranja', 'fosco', 'verde', 'marrom')): a = k * 1.3; tb([(x + math.cos(a) * .012, y + math.sin(a) * .012, z + .008), (x + math.cos(a) * .030, y + math.sin(a) * .030, z + .15 + .01 * (k % 3))], .0040, m, 6, 3)
def papeis(x, y, z, n=6, ang=0):
    for k in range(n): cx(x + .002 * (k % 3), y + .0015 * (k % 2), z + k * .0016, .21, .297, .0015, 'papel', 0, ang + (k * 37 % 5) - 2)
def cabos(x, y, s):
    for k in range(4): tb([(x, y + k * .05, .72), (x + s * .05, y + k * .07, .45), (x + s * (.02 + .03 * k), y + .05 + k * .05, .20), (x + s * .04, y + k * .09, .01), (x + s * (.10 + .03 * k), y - .05 + k * .1, .008)], .0042, 'cabo', 6, 22)
    cx(x + s * .02, y + .1, .30, .035, .05, .10, 'cabo', .006)
TZ = .74
def bancada(x0, x1, ys, frente, lado):  # tampos contínuos com divisórias; painel alto na frente
    y0, y1 = ys[0], ys[-1]; cx((x0 + x1) / 2, y0 - .0125, 0, x1 - x0 + .02, .025, frente, 'branco', .003); cx((x0 + x1) / 2, (y0 + y1) / 2, TZ - .025, x1 - x0, y1 - y0, .025, 'branco', .003)
    for y in ys[1:]: cx((x0 + x1) / 2 + .03 * lado, y - .0125, 0, (x1 - x0) - .06, .022, TZ - .025, 'branco', .003)
    cx(x0 + .10 if lado > 0 else x1 - .10, (y0 + y1) / 2, TZ - .20, .02, y1 - y0, .17, 'branco', .003)
    for z, x in ((.72, x0 + .12), (.72, x1 - .12)): o = cil(0, 0, 0, .006, .003, 'cinza', 12); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, y0 - .024, z)
grupo = 'esquerda'  # ilha da esquerda: pessoas do lado do quadro, cadeiras do lado do corredor
bancada(1.72, 2.46, (3.75, 4.95, 6.15, 7.20), 1.08, 1)
for k, (y, t) in enumerate(((4.35, 'tela1'), (5.55, 'tela3'), (6.65, 'tela2'))): monitor(2.14, y, TZ, -90 + (6, -4, 3)[k], t, True); teclado(1.90, y - .02, TZ, 90); 
monitor(2.22, 4.92, TZ, -98, 'tela3', True, .48)
for y in (4.3, 5.5, 6.6): cabos(2.40, y, 1)
for x, y, a, b_ in ((1.28, 4.32, -86, 1), (1.22, 5.52, -98, 0), (1.30, 6.62, -84, 0), (2.80, 5.85, 78, 0), (2.78, 6.80, 100, 0)): cadeira(x, y, a, b_)
papeis(1.92, 4.78, TZ, 9, 80); papeis(1.95, 6.05, TZ, 5, 95); caneca(1.86, 5.08, TZ); porta_lapis(2.28, 3.92, TZ); caneca(2.10, 6.98, TZ, 'laranja')
grupo = 'direita'
bancada(4.22, 4.92, (3.70, 4.85, 6.05, 7.45), 1.08, -1)
notebook(4.60, 4.28, TZ, 84)
for k, (y, t) in enumerate(((5.20, 'tela1'), (5.78, 'tela3'), (6.55, 'tela2'), (7.12, 'tela1'))): monitor(4.48, y, TZ, 90 + (8, -8, 5, -5)[k], t, True, .50)
for y in (5.5, 6.85): teclado(4.74, y, TZ, -90)
for y in (4.2, 5.3, 6.6): cabos(4.28, y, -1)
for x, y, a, b_ in ((5.22, 4.30, 94, 0), (5.24, 5.50, 82, 0), (5.22, 6.85, 92, 0), (3.90, 6.35, -98, 0), (3.92, 7.22, -84, 0)): cadeira(x, y, a, b_)
papeis(4.70, 4.62, TZ, 8, -80); porta_lapis(4.34, 4.95, TZ); caneca(4.36, 3.95, TZ); papeis(4.72, 6.18, TZ, 6, -95); cx(5.30, 7.75, 0, .36, .42, .95, 'cinza', .004); [cx(5.30, 7.66 + k * .05, .95, .24, .04, .30, 'papel' if k % 2 else 'gelo', .003) for k in range(4)]
# ---------- mesa da entrada (primeiro plano das fotos) ----------
grupo = 'entrada'
ct = p.curva([(1.15, .95), (1.30, 1.28), (1.9, 1.47), (2.75, 1.50), (3.45, 1.36), (3.92, 1.02), (4.05, .55), (3.9, .15), (1.2, .15)], 72, True); n = len(ct); cen = ct.mean(0); an = []
for f, z in ((.0, TZ), (.985, TZ), (.996, TZ - .003), (1, TZ - .010), (1, TZ - .022), (.994, TZ - .027), (0, TZ - .027)): an.append([(*(cen + (q_ - cen) * max(f, .001)), z) for q_ in ct])
add(p.grade('Mesa', an, M['branco'], True, 1)); cil(1.6, .65, 0, .035, TZ - .027, 'cinza'); cil(3.5, .65, 0, .035, TZ - .027, 'cinza')
monitor(2.02, .98, TZ, 17, 'tela2', False, .56); teclado(2.50, .74, TZ, 12, True); cadeira(2.62, 2.02, 188)
x, y = 3.42, .95; torno(x, y, TZ, ((.0001, .004), (.034, 0), (.037, .006), (.037, .15), (.034, .165), (.0001, .166)), 'agua'); torno(x, y, TZ + .160, ((.036, 0), (.0385, .003), (.0385, .038), (.030, .048), (.020, .05), (.019, .064), (.0001, .066)), 'preto'); torno(x, y, TZ + .004, ((.0001, 0), (.033, 0), (.0335, .10), (.0001, .10)), 'agua'); tb([(x - .022, y, TZ + .215), (x - .02, y, TZ + .236), (x + .012, y, TZ + .236), (x + .018, y, TZ + .218)], .005, 'preto', 6)
x, y = 3.12, .93; torno(x, y, TZ, ((.040, .001), (.078, 0), (.080, .003), (.080, .021), (.078, .024), (.040, .024), (.038, .021), (.038, .003), (.040, .001)), 'verde', 40); tb([(x - .05, y - .05, TZ + .034), (x + .005, y + .008, TZ + .036)], .0035, 'cromo', 8, 4); tb([(x + .004, y + .007, TZ + .036), (x + .03, y + .034, TZ + .037), (x + .06, y + .064, TZ + .036)], (.009), 'amarelo', 10, 8)
i = marca(); cx(0, 0, 0, .07, .145, .017, 'branco', .010, 0, 4); cx(0, .018, .0165, .056, .085, .002, 'preto', .002); girado(i, 2.92, .86, 8, TZ)
caneca(1.72, .82, TZ, 'creme'); porta_lapis(3.28, 1.10, TZ); cx(3.72, .80, TZ, .17, .24, .024, 'marrom', .006, -14); cx(3.73, .79, TZ + .024, .155, .22, .020, 'marrom', .006, -24); tb([(3.28, .70, TZ + .004), (3.36, .78, TZ + .004)], .0035, 'rosa', 6, 3)
i = marca(); cx(0, 0, 0, .045, .15, .016, 'preto', .006); o = cx(0, .0, .026, .04, .14, .026, 'preto', .011, 0, 3); o.rotation_euler = (math.radians(7), 0, 0); girado(i, 3.55, .62, 40, TZ)
# pinheirinho com neve e pinha, da foto
def pinheirinho(x, y, z, h, m='pinheiro'):
    torno(x, y, z, ((.0001, 0), (.030, 0), (.032, .022), (.0001, .022)), 'pinha', 16); rng = np.random.default_rng(4); cil(x, y, z + .02, .005, h * .85, 'pinha', 8)
    V = []; F = []; 
    for k in range(620):
        t = rng.random() ** .8; zz = z + .03 + t * (h - .03); R = (1 - t) * h * .30 + .004; a = rng.random() * 6.283; b0 = np.array([x, y, zz]); d = np.array([math.cos(a), math.sin(a), -.18 + .45 * t]); s_ = np.array([-math.sin(a), math.cos(a), 0]) * .0016; j = len(V); V += [b0 + s_ * 2, b0 - s_ * 2, b0 + d * R - s_, b0 + d * R + s_]; F += [(j, j + 1, j + 2, j + 3)]
    add(p.obj('folhas', V, F, M[m], liso=False)); rr = np.random.default_rng(2)
    for k in range(12): t = .1 + k / 14; a = k * 2.4; R = (1 - t) * h * .27; s_ = almofada(.012, .012, .012, 0, 2, 5); s_.data.materials[0] = M[('verm', 'ouro')[k % 2]]; s_.location = (x + math.cos(a) * R, y + math.sin(a) * R, z + .03 + t * (h - .03))
    s_ = torno(x, y, z + h, ((.0001, -.01), (.009, 0), (.0001, .012)), 'ouro', 5)
pinheirinho(1.50, 1.08, TZ, .24); pinheirinho(1.37, .93, TZ, .15)
# ---------- plantas (Poly Haven, CC0) ----------
grupo = 'plantas'
def planta(nome, x, y, z, alt, ang=0, reduz=1.0, var=None):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{S}/ph/{nome}/{nome}.gltf'); novos = [o for o in bpy.data.objects if o not in antes]; ms = [o for o in novos if o.type == 'MESH']; bpy.context.view_layer.update()
    for o in ms: w = o.matrix_world.copy(); o.parent = None; o.matrix_world = w
    if var: ms = [o for o in ms if o.name.endswith(var)]
    for o in novos:
        if o not in ms: bpy.data.objects.remove(o)
    o = p.juntar(nome, ms); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); V = p.coords(o); c = (V.min(0) + V.max(0)) / 2; V -= [c[0], c[1], V[:, 2].min()]; V *= alt / V[:, 2].max(); a = math.radians(ang); V = np.stack([V[:, 0] * math.cos(a) - V[:, 1] * math.sin(a) + x, V[:, 0] * math.sin(a) + V[:, 1] * math.cos(a) + y, V[:, 2] + z], 1); p.mover(o, V)
    if reduz < 1: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = reduz; p.aplicar(o)
    return add(o)
planta('potted_plant_04', 2.92, LY - .30, .878, .42, 30); planta('potted_plant_04', 2.20, LY - .22, .878, .34, 140); planta('potted_plant_02', 4.35, 3.92, TZ + .0, .0001 + .40, 60, .5) if 0 else planta('potted_plant_04', 4.80, 3.92, TZ, .36, 210)
def vaso(x, y, z, r, h, m='creme'): torno(x, y, z, ((.0001, 0), (r * .70, 0), (r * .74, .012), (r * .98, h - .02), (r, h), (r * .93, h), (r * .90, h - .03), (.0001, h - .035)), m, 40); torno(x, y, z + h - .034, ((.0001, .006), (r * .90, 0)), 'pinha', 24)
vaso(.42, 7.55, 0, .18, .34); planta('pachira_aquatica_01', .42, 7.55, .30, .95, 20, .6, '_c')
vaso(4.30, 1.98, 0, .20, .52, 'marrom'); planta('calathea_orbifolia_01', 4.30, 1.98, .48, .50, 80, 1, '_a')
vaso(1.16, 1.42, 0, .19, .62); planta('calathea_orbifolia_01', 1.16, 1.42, .58, .52, 200, 1, '_a')
exec(open('arte3d/natal.py', encoding='utf8').read())
bpy.context.view_layer.update(); print('OBJ', sum(len(v) for v in G.values()))
exec(open('arte3d/saida_escritorio.py', encoding='utf8').read())
