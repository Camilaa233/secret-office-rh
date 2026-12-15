# Esqueleto, pesos, animações, renderização de conferência e exportação GLB.
import bmesh
bpy.context.view_layer.update()
arm = bpy.data.armatures.new('Esqueleto'); rig = bpy.data.objects.new('Esqueleto', arm); bpy.context.scene.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
OSSO = {'quadril': ((0, .0, .60), (0, 0, .70), None), 'coluna': ((0, 0, .70), (0, 0, .83), 'quadril'), 'peito': ((0, 0, .83), (0, .005, 1.02), 'coluna'), 'pescoco': ((0, .005, 1.02), (0, 0, 1.10), 'peito'), 'cabeca': ((0, 0, 1.10), (0, 0, 1.48), 'pescoco')}
for s, l in ((1, 'E'), (-1, 'D')):  # E = esquerda do personagem (+X)
    o_, e_, w_ = eixo_braco(s); o_ = o_ + np.array([0, .002, -.01]); m_ = w_ + np.array([s * .013, -.018, -.115]); tp = lambda v: tuple(float(x) for x in v)
    OSSO.update({f'ombro{l}': ((s * .03, .005, 1.0), tp(o_ + np.array([-s * .01, 0, .01])), 'peito'), f'braco{l}': (tp(o_), tp(e_), f'ombro{l}'), f'antebraco{l}': (tp(e_), tp(w_), f'braco{l}'), f'mao{l}': (tp(w_), tp(m_), f'antebraco{l}'),
                 f'coxa{l}': ((s * .09, -.005, .56), (s * .10, -.015, .33), 'quadril'), f'perna{l}': ((s * .10, -.015, .33), (s * FX, .015, .09), f'coxa{l}'), f'pe{l}': ((s * FX, .015, .09), (s * (FX + .011), -.11, .02), f'perna{l}')})
for n_, (a_, b_, pai) in OSSO.items():
    o = arm.edit_bones.new(n_); o.head = a_; o.tail = b_; o.roll = 0
    if pai: o.parent = arm.edit_bones[pai]
bpy.ops.object.mode_set(mode='OBJECT')
# pesos: distância aos ossos no corpo inteiro, suavizada pela malha
CP = p.coords(corpo_ref); nomes = [n_ for n_ in OSSO if not n_.startswith('cabeca')] + ['cabeca']; W = np.zeros((len(CP), len(nomes)))
for j, n_ in enumerate(nomes):
    a_, b_, _ = OSSO[n_]; a_, b_ = np.array(a_, float), np.array(b_, float); t = np.clip(((CP - a_) @ (b_ - a_)) / ((b_ - a_) @ (b_ - a_)), 0, 1); d = np.linalg.norm(CP - (a_ + t[:, None] * (b_ - a_)), axis=1); W[:, j] = 1 / (d + .012) ** 5
lad = CP[:, 0]; Z_ = CP[:, 2]
for j, n_ in enumerate(nomes):
    b_membro = n_[:-1] in ('braco', 'antebraco', 'mao')
    if b_membro: W[:, j] *= np.where(braco | (np.abs(lad) > .115 * LB), 1, .02)
    else: W[:, j] *= np.where(braco & (np.abs(lad) > .16 * LB), .001, 1)
    if n_[-1] in 'ED' and n_ != 'cabeca' : W[:, j] *= np.where((lad > 0) == (n_[-1] == 'E'), 1, .02)
    if n_[:-1] in ('coxa', 'perna', 'pe'): W[:, j] *= np.where(braco, 0, 1)
    if n_ == 'cabeca': W[:, j] *= corpo.ss(Z_, 1.06, 1.12) * 50 + 1e-6
W[(Z_ > 1.12)] = 0; W[(Z_ > 1.12), nomes.index('cabeca')] = 1; W /= W.sum(1, keepdims=True)
E_ = np.array([e_.vertices[:] for e_ in corpo_ref.data.edges]); g_ = np.zeros(len(CP)); np.add.at(g_, E_[:, 0], 1); np.add.at(g_, E_[:, 1], 1)
for _ in range(14): M = np.zeros_like(W); np.add.at(M, E_[:, 0], W[E_[:, 1]]); np.add.at(M, E_[:, 1], W[E_[:, 0]]); W = .5 * W + .5 * M / np.maximum(g_, 1)[:, None]
from mathutils.kdtree import KDTree
kd = KDTree(len(CP)); [kd.insert(q_, i) for i, q_ in enumerate(CP)]; kd.balance()
def pesar(o, rigido=None, fn=None):
    P = p.coords(o); w = np.zeros((len(P), len(nomes)))
    if rigido: w[:, nomes.index(rigido)] = 1
    else:
        for i, q_ in enumerate(P): nb = kd.find_n(q_, 5); f = np.array([1 / (d_ + 1e-4) for _, _, d_ in nb]); w[i] = (W[[k for _, k, _ in nb]] * f[:, None]).sum(0) / f.sum()
    if fn: w = fn(P, w)
    top = np.argsort(-w, 1)[:, :4]
    for j, n_ in enumerate(nomes): o.vertex_groups.new(name=n_)
    for i in range(len(P)):
        s4 = w[i, top[i]].sum()
        for j in top[i]:
            if w[i, j] / s4 > .01: o.vertex_groups[int(j)].add([i], float(w[i, j] / s4), 'REPLACE')
    o.parent = rig; m = o.modifiers.new('Esqueleto', 'ARMATURE'); m.object = rig
# avental: a saia acompanha quadril e, um pouco, as coxas
def saia_w(P, w):
    iq, iE, iD = (nomes.index(k) for k in ('quadril', 'coxaE', 'coxaD')); z_ = P[:, 2]; b_ = z_ < .81; f = np.clip((.70 - z_) / .23, 0, 1) * .75; e_ = corpo.ss(P[:, 0], -.05, .05); w[b_] = 0; w[b_, iq] = 1 - f[b_]; w[b_, iE] = (f * e_)[b_]; w[b_, iD] = (f * (1 - e_))[b_]; return w
def cab_w(P, w): w[:] = 0; f = corpo.ss(P[:, 2], .90, 1.10); w[:, nomes.index('cabeca')] = .35 + .65 * f; w[:, nomes.index('peito')] = .65 * (1 - f); return w
def sem_braco(P, w):
    for n_ in nomes:
        if n_[:-1] in ('braco', 'antebraco', 'mao'): w[:, nomes.index(n_)] = 0
    w[:, nomes.index('quadril')] += .02
    return w / w.sum(1, keepdims=True)
grupos = {}
for o in tronco + cab: grupos.setdefault((o.data.materials[0].name, o in cab), []).append(o)
finais = [x for x in (nova, cabelo, barba) if x] + olhos
for (n_, c_), l in grupos.items(): o = p.juntar(('Cab_' if c_ else '') + n_, l); finais.append(o); pesar(o, 'cabeca' if c_ else None, None if c_ else (lambda P, w: saia_w(P, sem_braco(P, w))) if n_ in ('Avental', 'Costura', 'Emblema') else sem_braco if n_ in ('Calca', 'Barra') else None)
if modo == 'glb':
    jx = {}
    for n_, l_, f_ in EXTRA: jx.setdefault((n_, f_), []).extend(l_)
    for (n_, f_), l_ in jx.items():
        o = p.juntar('X_' + n_ + (f_[-1] if f_ in ('peE', 'peD') else ''), l_); finais.append(o)
        if f_ in ('peE', 'peD'): pesar(o, 'perna' + f_[-1])
        else: pesar(o, None, (lambda P, w: saia_w(P, sem_braco(P, w))) if f_ == 'saia' else sem_braco if f_ == 'perna' else None)
pesar(nova, None, lambda P, w: (lambda f: (w.__imul__((1 - f)[:, None]), w.__setitem__((slice(None), nomes.index('cabeca')), w[:, nomes.index('cabeca')] + f), w)[-1])(np.maximum(corpo.ss(P[:, 2], 1.085, 1.115), corpo.ss(P[:, 2], 1.066, 1.08) * corpo.ss(-P[:, 1], .065, .085)))); cabelo and pesar(cabelo, None, cab_w if C['cabelo'] != 'topete' else None); barba and pesar(barba, 'cabeca')
for l, s in (('E', 1), ('D', -1)):
    por_mat = {}
    for o, q_ in pes_:
        if q_ == s: por_mat.setdefault(o.data.materials[0].name, []).append(o)
    for n_, l_ in por_mat.items(): o = p.juntar(f'Pe{l}_{n_}', l_); finais.append(o); pesar(o, None, lambda P, w, l=l: (lambda f: (w.__setitem__((slice(None),), 0), w.__setitem__((slice(None), nomes.index('pe' + l)), 1 - f), w.__setitem__((slice(None), nomes.index('perna' + l)), f), w)[-1])(corpo.ss(P[:, 2], .09, .13)))
# expressão: piscar e sorriso aberto como chaves de forma
def palpebra(V):
    X = V.copy()
    for o in olhos:
        c = np.array(o.location); d = V - c; d[:, 0] /= LG; dist = np.linalg.norm(d, axis=1); perto = (dist < .0665 * 1.30) & (d[:, 1] < .02); ang = np.arctan2(d[:, 2], -d[:, 1]); r_ = np.hypot(d[:, 1], d[:, 2]); a0 = math.radians(-14); w_ = np.where(perto, np.clip(1 - (dist / .0665 - 1.02) / .2, 0, 1), 0)
        na = np.where(ang > a0, a0 + (ang - a0) * np.clip((ang - math.radians(28)) / math.radians(62), 0.03, 1), ang); rr = np.maximum(r_, np.sqrt(np.maximum(.0665 ** 2 - d[:, 0] ** 2, 0)) + .0025); Y = V.copy(); Y[:, 1] = c[1] - np.cos(na) * rr; Y[:, 2] = c[2] + np.sin(na) * rr; X = X + (Y - V) * w_[:, None]
    return X
def chave(o, nome, X):
    if not o.data.shape_keys: o.shape_key_add(name='Basis')
    k = o.shape_key_add(name=nome); k.data.foreach_set('co', np.asarray(X, np.float32).ravel()); k.value = 0; return k
kp = chave(nova, 'piscar', CAB.piscar(p.coords(nova))); kb = chave(nova, 'boca', V_ALT)
if barba: chave(barba, 'boca', BALT)
if modo == 'glb':  # formatos do camarim: rosto, nariz e boca
    V = p.coords(nova); z, y, ax = V[:, 2], V[:, 1], np.abs(V[:, 0]); cb = corpo.ss(z, 1.10, 1.15)
    ZR = CAB.nz; ZB = (CAB.zm + CAB.zc) / 2; ZQ = CAB.queixo
    def largura(f): X = V.copy(); X[:, 0] *= 1 + (f(z) - 1) * cb * corpo.ss(y, .10, -.02); return X
    X = largura(lambda z: 1 - .05 * corpo.ss(z, 1.30, 1.16)); X[:, 2] -= .012 * corpo.ss(z, ZB, ZQ) * corpo.ss(-y, .03, .10) * cb; chave(nova, 'rostoOval', X)
    X = largura(lambda z: 1 + .03 * corpo.ss(z, 1.22, 1.30) - .10 * corpo.ss(z, 1.24, 1.14)); chave(nova, 'rostoCoracao', X); chave(nova, 'rostoQuadrado', largura(lambda z: 1 + .075 * corpo.ss(z, 1.26, 1.18)))
    cn = np.array([0, np.min(y[(np.abs(z - ZR) < .02) & (ax < .02)]) + .022, ZR]); w = corpo.g(V, cn, (.034, .032, .026)); X = V + (V - cn) * np.array([.42, .10, .16]) * w[:, None]; chave(nova, 'nariz', X)
    fr = corpo.ss(-y, .08, .12); cx_ = CAB.bw; qa = np.stack([ax, z], 1); w = np.exp(-(((ax - cx_) / .026) ** 2 + ((z - ZB - .012) / .026) ** 2)) * fr; w2 = np.exp(-((ax / .030) ** 2 + ((z - ZB) / .022) ** 2)) * fr
    X = V.copy(); X[:, 2] += -.026 * w + .006 * w2; chave(nova, 'bocaTriste', X); w = np.exp(-((ax / .085) ** 4 + ((z - ZB + .004) / .034) ** 4)) * fr; X = V.copy(); X[:, 0] *= 1 - .42 * w; X[:, 1] -= .008 * w2; chave(nova, 'bico', X)

for o in finais:
    if o.name == 'Cab_Cilios':  # cílios descem com a pálpebra
        V = p.coords(o); X = V.copy(); ax = np.abs(V[:, 0]); up, lo = CAB.palp(np.clip(ax, CAB.ex - CAB.ew * .999, CAB.ex + CAB.ew * .999)); X[:, 2] = lo + .14 * (up - lo) - (V[:, 2] - up) * .45; q_ = np.sqrt(np.maximum((cabeca.R + .0026) ** 2 - (ax - CAB.olho[0]) ** 2 - (X[:, 2] - CAB.olho[2]) ** 2, 1e-5)); X[:, 1] = np.minimum(V[:, 1] + .004, CAB.olho[1] - q_ - .0012); chave(o, 'piscar', X)
    if o.name.startswith('Cab_Sobrancelha'):
        V = p.coords(o); ax = np.abs(V[:, 0]); u = np.clip((ax - .025) / .10, 0, 1); X = V.copy(); X[:, 2] += .016; X[:, 1] += .004; chave(o, 'cima', X); X = V.copy(); X[:, 2] += -.020 * (1 - u) + .006 * u; X[:, 0] *= .97; X[:, 1] -= .003 * (1 - u); chave(o, 'brava', X); X = V.copy(); X[:, 2] += .012 * (1 - u) - .012 * u; chave(o, 'triste', X)
for o in olhos: o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = 'cabeca'; o.matrix_parent_inverse = (rig.matrix_world @ rig.pose.bones['cabeca'].matrix @ __import__('mathutils').Matrix.Translation((0, rig.data.bones['cabeca'].length, 0))).inverted()
corpo_ref.hide_render = True
# ---------- animações ----------
from mathutils import Quaternion, Matrix
bpy.context.scene.render.fps = 24; PB_ = rig.pose.bones
for b_ in PB_: b_.rotation_mode = 'QUATERNION'
def girar(nome, rx=0, ry=0, rz=0, torce=0):  # graus, nos eixos do mundo (repouso)
    b_ = PB_[nome]; R = (Matrix.Rotation(math.radians(rz), 3, 'Z') @ Matrix.Rotation(math.radians(ry), 3, 'Y') @ Matrix.Rotation(math.radians(rx), 3, 'X') @ Matrix.Rotation(math.radians(-torce if b_.bone.head_local.x > 0 else torce), 3, 'Z')); M = b_.bone.matrix_local.to_3x3(); b_.rotation_quaternion = (M.inverted() @ R @ M).to_quaternion()
def pose(d, f=None, desl=None):
    for b_ in PB_: b_.rotation_quaternion = (1, 0, 0, 0); b_.location = (0, 0, 0)
    for k, v in d.items(): girar(k, *v)
    if desl: PB_['quadril'].location = PB_['quadril'].bone.matrix_local.to_3x3().inverted() @ Vector(desl)
    if f is not None:
        for b_ in PB_: b_.keyframe_insert('rotation_quaternion', frame=f); b_.keyframe_insert('location', frame=f)
BASE_P = {'bracoE': (0, 11, 0), 'bracoD': (0, -11, 0), 'antebracoE': (-14, 6, 0), 'antebracoD': (-14, -6, 0)}
def acao(nome, quadros):
    rig.animation_data_create(); a_ = bpy.data.actions.new(nome); a_.use_fake_user = True; rig.animation_data.action = a_
    for f, d, *dz in quadros: pose({**BASE_P, **d}, f, dz[0] if dz else None)
    t_ = rig.animation_data.nla_tracks.new(); t_.name = nome; t_.strips.new(nome, int(quadros[0][0]), a_); t_.mute = True; rig.animation_data.action = None
resp = lambda k: {'peito': (-1.2 * k, 0, 0), 'coluna': (.4 * k, 0, 0), 'cabeca': (1.0 * k, 2.2 * k, 3 * k), 'bracoE': (0, 20 - 1.5 * k, 0), 'bracoD': (0, -20 + 1.5 * k, 0)}
acao('parado', [(1, resp(0)), (25, resp(1)), (49, resp(0)), (73, resp(-.8)), (97, resp(0))])
def ac(k, e=1): return {'bracoD': (-10 * e, 50 * e - 20, 0), 'antebracoD': (-20, 92 * e + k, 0), 'maoD': (0, k * .6, 0), 'cabeca': (0, -5 * e, 0), 'coluna': (0, -2 * e, 0)}
acao('acenar', [(1, {}), (12, ac(0)), (18, ac(22)), (25, ac(-16)), (32, ac(22)), (39, ac(-16)), (46, ac(10)), (62, {})])
SENT = {'coxaE': (-84, 0, 4), 'coxaD': (-84, 0, -4), 'pernaE': (80, 0, 0), 'pernaD': (80, 0, 0), 'coluna': (4, 0, 0), 'cabeca': (6, 0, 0)}
def dig(a_, b_, h): return {**SENT, 'bracoE': (-24, 30, -6), 'bracoD': (-24, -30, 6), 'antebracoE': (-62 + a_, 22, -10, 50), 'antebracoD': (-62 + b_, -22, 10, 50), 'maoE': (6 - a_ * 1.5, 0, 0, 42), 'maoD': (6 - b_ * 1.5, 0, 0, 42), 'cabeca': (6 + h, 0, h)}
acao('digitando', [(1, dig(0, 3, 0), (0, 0, -.10)), (6, dig(4, 0, .5), (0, 0, -.10)), (11, dig(0, 4, 1), (0, 0, -.10)), (16, dig(3, 0, 1), (0, 0, -.10)), (21, dig(0, 3, .5), (0, 0, -.10)), (25, dig(0, 3, 0), (0, 0, -.10))])
pose(BASE_P)
ORIG = [o for o in bpy.data.objects if o.name == 'ref']
# ---------- conferência ----------
if modo != 'glb':
    cena.estudio(); corpo_ref.hide_render = True; AM = 12
    if modo == 'poses':
        for k, (d, ds) in enumerate((({**BASE_P, **ac(10)}, None), ({**BASE_P, **dig(0, 3, 0)}, (0, 0, -.1)))): pose(d, None, ds); cena.camera((-2.6, -5.4, 1.1), (0, 0, .76), 110); cena.render(f'{S}/r_{QUEM}_{k + 1}.png', 420, 520, AM)
    else:
        cena.camera((0, -6, .82), (0, 0, .77), 118); cena.render(f'{S}/r_{QUEM}_1.png', 420, 620, AM); cena.camera((-3.6, 4.8, .95), (0, 0, .77), 118); cena.render(f'{S}/r_{QUEM}_2.png', 420, 620, AM)
print('TRI', sum(len(q.vertices) - 2 for o in finais for q in o.data.polygons))
bpy.data.objects.remove(corpo_ref)
if modo == 'glb':
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'../entrega/{QUEM}.blend')) if os.path.isdir('../entrega') else None
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in finais + [rig]]
    bpy.ops.export_scene.gltf(filepath=f'{S}/{QUEM}_bruta.glb', use_selection=True, export_animations=False, export_morph=True, export_vertex_color='MATERIAL', export_yup=True, export_apply=False, export_image_format='AUTO'); print('GLB', os.path.getsize(f'{S}/{QUEM}_bruta.glb'))
