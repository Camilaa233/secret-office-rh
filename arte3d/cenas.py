# Camarim, sala do sorteio (com a caixa de presente que abre) e trenzinho. Reaproveita só as ferramentas de modelagem do escritório.
# Uso: blender -b --python arte3d/cenas.py -- <pasta temporária> <ver|final>
import ast, time
_s = open('arte3d/escritorio.py', encoding='utf8').read(); _n = open('arte3d/natal.py', encoding='utf8').read()
def _ate(src, fim=None):  # só importações, funções e preparação de materiais (nada de cenário)
    t = ast.parse(src); corpo_ = []
    for n in t.body:
        if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef)) or (fim and n.lineno < fim): corpo_.append(n)
    return compile(ast.Module(corpo_, []), 'ferramentas', 'exec')
exec(_ate(_s, [i + 1 for i, l in enumerate(_s.split('\n')) if l.startswith("G = {}")][0] + 1)); exec(_ate(_n, 5)); from mathutils import Matrix
M.update(papelP=mat('ParedeCamarim', '#efe2cc', .9), faixa=mat('FaixaParede', '#e6d3b6', .9), lambri=mat('Lambri', '#7a4426', .5), tapete=mat('Tapete', '#f1e6d3', .95), tapeteM=mat('TapeteMarrom', '#8a4a2a', .95), veludo=mat('Veludo', '#9c2f33', .9), veludoE=mat('VeludoEscuro', '#23382d', .92), espelho=mat('Espelho', '#eef2f2', .04, 1), linho=mat('Linho', '#f8e9d2', .9), avental=mat('Avental', '#7d3f22', .75), noel=mat('RoupaNoel', '#b02a30', .9), musgo=mat('RoupaVerde', '#4d6b4a', .9), azul=mat('RoupaAzul', '#2f3c55', .9), estofo=mat('Estofado', '#e88242', .8), chaoE=com_tex(mat('PisoEscuro', '#7a5233', .4), 'piso.jpg'), cera=mat('Cera', '#f6ead2', .5), chama=mat('Chama', '#ffc66b', .5), toalha=mat('Toalha', '#f3e6cf', .92), emblema=mat('Emblema', '#ffffff', .6), caixaP=mat('CaixaVermelha', '#a3242a', .42), dentro=mat('CaixaDentro', '#f3d9a0', .8), trem1=mat('TremVermelho', '#b3261e', .28), trem2=mat('TremVerde', '#2f5a40', .3), ferro=mat('Ferro', '#3b3d42', .4, .8))
b = bsdf(M['chama']); b.inputs['Emission Color'].default_value = (1, .62, .22, 1); b.inputs['Emission Strength'].default_value = 8
t_ = M['emblema'].node_tree.nodes.new('ShaderNodeTexImage'); t_.image = img(os.path.abspath('public/marca/emblema.png')); M['emblema'].node_tree.links.new(t_.outputs[0], bsdf(M['emblema']).inputs['Base Color']); M['emblema'].node_tree.links.new(t_.outputs[1], bsdf(M['emblema']).inputs['Alpha'])
G.clear(); M2 = M

# ================= camarim =================
grupo = 'camarim'; PY = 2.6; W = 7.2
e_ = .5; add(p.obj('chao', [(-W, -5.5, 0), (W, -5.5, 0), (W, PY, 0), (-W, PY, 0)], [(0, 1, 2, 3)], M['piso'], [(a / 2.4, b_ / 1.36) for b_, a in ((-W, -5.5), (W, -5.5), (W, PY), (-W, PY))], liso=False))
cx(0, PY + .05, 0, 2 * W, .1, 4.4, 'papelP', 0)
for k in range(-24, 25): cx(k * .30, PY - .001, 1.05, .15, .004, 3.4, 'faixa', 0)
cx(0, PY - .012, 0, 2 * W, .03, 1.02, 'lambri', 0); cx(0, PY - .04, 1.00, 2 * W, .08, .05, 'trilho', .010); cx(0, PY - .035, 0, 2 * W, .07, .15, 'trilho', .010); cx(0, PY - .05, 3.55, 2 * W, .10, .12, 'trilho', .02)
for k in range(-9, 10):
    x = k * .78
    for dx, w_, z, h_ in ((0, .62, .24, .03), (0, .62, .86, .03), (-.30, .03, .24, .65), (.30, .03, .24, .65)): cx(x + dx, PY - .034, z, w_, .022, h_, 'trilho', .005)
# tapete redondo com borda e franjas
torno(0, 0, 0, ((.0001, .016), (1.18, .016), (1.19, .016)), 'tapete', 72); torno(0, 0, 0, ((1.19, .017), (1.30, .017)), 'tapeteM', 72); torno(0, 0, 0, ((1.30, .016), (1.46, .016), (1.48, .008), (1.48, 0)), 'tapete', 72); torno(0, 0, 0, ((.60, .0175), (.655, .0175)), 'tapeteM', 72)
for k in range(150): a = k / 150 * 2 * math.pi; o = cx(0, 0, 0, .07, .016, .006, 'tapete', 0, 0); o.matrix_world = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((1.50, 0, 0))
# penteadeira com espelho de lâmpadas
X, Y = -2.35, 2.22; cx(X, Y, .74, 1.55, .56, .05, 'trilho', .012); [cx(X + s * .52, Y + .02, 0, .46, .50, .74, 'lambri', .012) for s in (-1, 1)]
for s in (-1, 1):
    for k in range(3): cx(X + s * .52, Y - .235, .06 + k * .225, .41, .02, .205, 'trilho', .008); tb([(X + s * .52 - .05, Y - .25, .165 + k * .225), (X + s * .52 - .04, Y - .275, .165 + k * .225), (X + s * .52 + .04, Y - .275, .165 + k * .225), (X + s * .52 + .05, Y - .25, .165 + k * .225)], .006, 'ouro', 8, 12)
def contorno(w, h, r, n=14): return [(sx * (w - r) + math.cos(a) * r * 1, sz * (h - r) + math.sin(a) * r) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(L(a0, a0 + 90, n))]
c1, c2 = contorno(.66, .56, .16), contorno(.56, .46, .10); ZE = 1.42; YE = 2.42; n = len(c1)
add(p.grade('moldura', [[(X + a, YE + dy, ZE + c) for a, c in cc] for cc, dy in ((c1, .04), (c1, -.03), (c2, -.045), (c2, -.02))], M['trilho'], True, 1, inverter=True)); add(p.obj('vidro', [(X + a, YE - .022, ZE + c) for a, c in c2], [tuple(range(n))[::-1]], M['espelho'], liso=False))
cl = np.array(contorno(.61, .51, .13, 12)); cl = np.vstack([cl, cl[:1]]); q_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cl, axis=0), axis=1))]; u_ = L(0, q_[-1], 22, endpoint=False)
for a, c in zip(np.interp(u_, q_, cl[:, 0]), np.interp(u_, q_, cl[:, 1])):
    o = almofada(.062, .062, .062, 0, 2, 10); o.data.materials[0] = M['tubo']; o.location = (X + a, YE - .065, ZE + c); o = cil(0, 0, 0, .018, .02, 'ouro', 12); o.rotation_euler = (math.radians(90), 0, 0); o.location = (X + a, YE - .03, ZE + c)
for dx, r, h, m in ((-.52, .030, .13, 'verm'), (-.43, .024, .10, 'creme'), (-.34, .035, .06, 'ouro'), (.50, .04, .08, 'creme')): cil(X + dx, Y - .02, .79, r, h, m, 20); torno(X + dx, Y - .02, .79 + h, ((r * .5, 0), (r * .5, .02), (.0001, .022)), 'ouro', 16)
for k in range(4): a = k * 1.4; tb([(X + .50, Y - .02, .85), (X + .50 + math.cos(a) * .03, Y - .02 + math.sin(a) * .03, 1.0)], .004, 'trilho', 6, 3); o = almofada(.026, .026, .05, 0, 2, 6); o.data.materials[0] = M['tapeteM']; o.location = (X + .50 + math.cos(a) * .033, Y - .02 + math.sin(a) * .033, 1.02)
presente(X + .18, Y - .06, .79, .16, .14, .09, 15, 'papelV', 'fitaO')
X, Y = -2.35, 1.35; a = almofada(.50, .50, .15, 0, 2.2); a.data.materials[0] = M['estofo']; a.location = (X, Y, .47); torno(X, Y, .36, ((.0001, 0), (.22, 0), (.23, .05), (.0001, .05)), 'trilho', 32)
for k in range(4): g = k * math.pi / 2 + .78; add(p.tubo('pe', [(X + math.cos(g) * .17, Y + math.sin(g) * .17, .37), (X + math.cos(g) * .23, Y + math.sin(g) * .23, 0)], np.array([.022, .014]), M['trilho'], 10))
# arara com roupas
def roupa(x, m, comp=.62, barra=None, manga=True, saia=0):
    i = marca(); z0 = 1.56; R_ = []
    for t in L(0, 1, 14): w = .06 + .155 * min(1, t / .10) ** .6 + (.012 + saia) * t; d = .022 + .040 * min(1, t / .18) + .02 * t + saia * .4 * t; R_.append([(math.cos(a) * d * (1 + .10 * t * math.sin(a * 7 + x * 20)), math.sin(a) * w, z0 - .02 - .05 * min(1, t / .10) - t * comp) for a in L(0, 2 * np.pi, 36, endpoint=False)])
    add(p.grade('corpo', R_, M[m], True, 6, inverter=True))
    if manga:
        for s in (-1, 1): P = [(0, s * .185, z0 - .085), (.01, s * .235, z0 - .20), (.015, s * .250, z0 - .44)]; add(p.tubo('manga', p.curva(P, 12), L(.050, .040, 12), M[m], 12)); (barra and add(p.tubo('punho', [(.015, s * .250, z0 - .42), (.016, s * .251, z0 - .46)], .050, M[barra], 12)))
    if barra: z_ = z0 - .07 - comp; add(p.tubo('barra', [(math.cos(a) * (.085 + saia * .4), math.sin(a) * (.232 + saia), z_ + .02) for a in L(0, 2 * np.pi, 30)], .026, M[barra], 8))
    tb([(0, -.17, z0 - .03), (0, 0, z0 + .02), (0, .17, z0 - .03)], .007, 'trilho', 8, 12); tb([(0, 0, z0 + .02), (0, 0, z0 + .07), (0, .022, z0 + .10), (0, .012, z0 + .125), (0, -.012, z0 + .115)], .0035, 'cromo', 6, 14); girado(i, x, 0, 0)
ini = marca()
for s in (-1, 1): tb([(s * .86, 0, .07), (s * .86, 0, 1.66)], .017, 'ouro', 12, 3); tb([(s * .86, -.28, .07), (s * .86, .28, .07)], .017, 'ouro', 12, 3); [almofada(.05, .05, .05, 0, 2, 8).__setattr__('location', (s * .86, t, .028)) for t in (-.26, .26)]
tb([(-.92, 0, 1.66), (.92, 0, 1.66)], .015, 'ouro', 12, 3); cx(0, 0, .12, 1.72, .34, .02, 'trilho', .006)
lista = (('linho', .50, None, 1, 0), ('noel', .56, 'neve', 1, 0), ('avental', .72, None, 0, .02), ('musgo', .52, None, 1, 0), ('linho', .50, None, 1, 0), ('veludo', .82, None, 0, .10), ('azul', .60, None, 1, 0), ('laranja', .52, 'neve', 1, 0))
for k, (m, c, b_, mg, s_) in enumerate(lista): antes_ = len(G[grupo]); roupa(-.70 + k * .20, m, c, b_, mg, s_)
for k, (x, m) in enumerate(((-.60, 'papelK'), (-.18, 'papelC'), (.28, 'papelR'))): presente(x, 0, .14, .32, .26, .16 + .03 * k, 0, m, 'fitaV' if k < 2 else 'fitaO')
girado(ini, 2.35, 1.55, -28)
# cortina de veludo, quadro com o emblema, guirlanda de luzes e vaso
for x0, x1 in ((.50, 1.12), (3.72, 4.5)):
    add(p.grade('cortina', [[(x, PY - .16 + .045 * math.sin((x - x0) * 46) * (.6 + .4 * t), .02 + (1 - t) * 3.42) for x in L(x0, x1, 70)] for t in L(0, 1, 8)], M['veludo'], False, 4)); cx((x0 + x1) / 2, PY - .16, 1.28, x1 - x0 + .06, .14, .05, 'fitaO', .02)
tb([(-.2, PY - .16, 3.46), (5.2, PY - .16, 3.46)], .022, 'ouro', 12, 4)
o = torno(0, 0, 0, ((.0001, 0), (.40, 0), (.42, .015), (.41, .04), (.365, .045), (.36, .030), (.0001, .030)), 'trilho', 56); o.rotation_euler = (math.radians(90), 0, 0); o.location = (-.52, PY - .01, 2.42)
add(p.obj('emb', [(-.52 - .31, PY - .046, 2.42 - .31), (-.52 + .31, PY - .046, 2.42 - .31), (-.52 + .31, PY - .046, 2.42 + .31), (-.52 - .31, PY - .046, 2.42 + .31)], [(0, 1, 2, 3)], M['emblema'], [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False)); o = torno(0, 0, 0, ((.0001, 0), (.358, 0)), 'papelC', 48); o.rotation_euler = (math.radians(90), 0, 0); o.location = (-.52, PY - .042, 2.42)
guirlanda([(-3.1, PY - .10, 2.02), (-2.75, PY - .12, 2.14), (-2.35, PY - .12, 2.10), (-1.95, PY - .12, 2.14), (-1.6, PY - .10, 2.02)], 8, .06)
for k in range(4): a, b_ = -6 + k * 3.0, -3 + k * 3.0; guirlanda([(a, PY - .06, 3.46), (a + .75, PY - .10, 3.20), (a + 1.5, PY - .11, 3.12), (a + 2.25, PY - .10, 3.20), (b_, PY - .06, 3.46)], 9, .07)
arvore(-4.35, 1.75, 1.95); presente(-3.75, 1.45, 0, .34, .30, .26, 18, 'papelR', 'fitaO'); presente(-4.0, 1.05, 0, .26, .26, .18, -15, 'papelV', 'fitaO'); presente(-4.75, 1.1, 0, .30, .24, .30, 8, 'papelK', 'fitaV')
presente(3.75, .95, 0, .46, .40, .30, 20, 'papelV', 'fitaO'); presente(3.72, .96, .33, .30, .28, .20, -8, 'papelC', 'fitaV'); presente(4.25, .65, 0, .28, .28, .22, 35, 'papelR', 'fitaO')

# ================= sala do sorteio =================
grupo = 'sorteio'
add(p.obj('chaoS', [(-7, -7, 0), (7, -7, 0), (7, 6, 0), (-7, 6, 0)], [(0, 1, 2, 3)], M['chaoE'], [(b_ / 2.4, a / 1.36) for a, b_ in ((-7, -7), (7, -7), (7, 6), (-7, 6))], liso=False))
add(p.grade('veludoF', [[(math.sin(a) * (5.6 + .13 * math.sin(a * 46) * (.5 + .5 * t)), math.cos(a) * (4.6 + .13 * math.sin(a * 46) * (.5 + .5 * t)), .01 + (1 - t) * 6.4) for a in L(-2.0, 2.0, 420)] for t in L(0, 1, 5)], M['veludoE'], False, 4))
torno(0, 0, 0, ((.0001, .0), (.50, 0), (.52, .04), (.42, .07), (.16, .12), (.10, .20), (.12, .40), (.16, .52), (.11, .66), (.12, .84), (.30, .97), (.0001, .97)), 'lambri', 48); torno(0, 0, .97, ((.0001, 0), (1.30, 0), (1.33, .03), (1.30, .065), (.0001, .065)), 'trilho', 80)
tA = L(0, 2 * np.pi, 160, endpoint=False); add(p.grade('toalha', [[(math.cos(a) * r, math.sin(a) * r, z) for a in tA] for r, z in ((.0001, 1.044), (1.0, 1.044), (1.335, 1.044))] + [[(math.cos(a) * (1.36 + .035 * k * math.sin(a * 22)), math.sin(a) * (1.36 + .035 * k * math.sin(a * 22)), 1.036 - .20 * k * (1 + .16 * abs(math.cos(a * 11)))) for a in tA] for k in (0, .5, 1)], M['toalha'], True, 2))
torno(0, 0, 1.046, ((.60, 0), (.63, .002), (.66, 0)), 'fitaO', 96)
def vela(x, y, z, h): torno(x, y, z, ((.0001, 0), (.075, 0), (.080, .008), (.050, .014), (.024, .035), (.030, .048), (.0001, .048)), 'ouro', 28); torno(x, y, z + .046, ((.024, 0), (.025, h - .008), (.021, h), (.010, h - .004), (.0001, h - .004)), 'cera', 20); cil(x, y, z + .042 + h, .0018, .014, 'fosco', 6); torno(x, y, z + .048 + h, ((.0001, 0), (.0085, .012), (.0075, .024), (.0001, .050)), 'chama', 12)
vela(-.88, .22, 1.045, .22); vela(-.74, .46, 1.045, .15); vela(.90, .30, 1.045, .18)
for x, y, m in ((-.92, -.30, 'bola2'), (-.80, -.44, 'bola1'), (.84, -.42, 'bola1'), (.98, -.24, 'bola3')): bola(x, y, 1.10, .055, m)
for s in (-1, 1): guirlanda([(s * .66, .62, 1.07), (s * 1.02, .42, 1.07), (s * 1.16, .05, 1.07), (s * 1.08, -.28, 1.07)], 4, .05)
arvore(-3.1, 2.3, 2.75); presente(-2.4, 1.75, 0, .46, .40, .34, 20, 'papelR', 'fitaO'); presente(-2.85, 1.35, 0, .34, .34, .24, -18, 'papelC', 'fitaV'); presente(-3.6, 1.45, 0, .40, .34, .44, 10, 'papelV', 'fitaO'); presente(2.55, 1.9, 0, .56, .50, .44, -20, 'papelV', 'fitaO'); presente(2.58, 1.88, .48, .36, .34, .26, 12, 'papelR', 'fitaO'); presente(3.2, 1.5, 0, .36, .36, .30, 25, 'papelK', 'fitaV')
# caixa do segredo: corpo oco e tampa com laço (a origem da tampa é o centro da borda de baixo)
B, HB, E2 = .40, .58, .018; grupo = 'caixa_corpo'
for x, y, w, d in ((0, -B + E2 / 2, 2 * B, E2), (0, B - E2 / 2, 2 * B, E2), (-B + E2 / 2, 0, E2, 2 * B), (B - E2 / 2, 0, E2, 2 * B)): cx(x, y, 0, w, d, HB, 'caixaP', .003)
cx(0, 0, .004, 2 * B - .03, 2 * B - .03, .012, 'dentro', 0)
for x, y, w, d in ((0, -B + E2 + .002, 2 * B - .04, .002), (0, B - E2 - .002, 2 * B - .04, .002), (-B + E2 + .002, 0, .002, 2 * B - .04), (B - E2 - .002, 0, .002, 2 * B - .04)): cx(x, y, .01, w, d, HB - .02, 'dentro', 0)
for x, y, w, d in ((0, -B, .10, .008), (0, B, .10, .008), (-B, 0, .008, .10), (B, 0, .008, .10)): cx(x, y, 0, w, d, HB, 'fitaO', .002)
for k in range(5):
    for j in range(4):
        for f in range(4): u = -B + .08 + k * .16 + (.08 if j % 2 else 0); R_ = Matrix.Rotation(f * math.pi / 2, 4, 'Z'); (abs(u) < .34 and abs(u) > .085) and add(p.obj('est', [tuple(R_ @ Vector((u + math.cos(a * math.pi / 5 + math.pi / 2) * (.017 if a % 2 == 0 else .007), -B - .0012, .07 + j * .145 + math.sin(a * math.pi / 5 + math.pi / 2) * (.017 if a % 2 == 0 else .007)))) for a in range(10)], [tuple(range(10))], M['ouro'], liso=False))
grupo = 'caixa_tampa'; T = B + .022; cx(0, 0, .135, 2 * T, 2 * T, .022, 'caixaP', .006)
for x, y, w, d in ((0, -T + .009, 2 * T, .018), (0, T - .009, 2 * T, .018), (-T + .009, 0, .018, 2 * T), (T - .009, 0, .018, 2 * T)): cx(x, y, 0, w, d, .15, 'caixaP', .004)
cx(0, 0, .156, .10, 2 * T + .004, .004, 'fitaO', .001); cx(0, 0, .156, 2 * T + .004, .10, .004, 'fitaO', .001)
for x, y, w, d in ((0, -T, .10, .008), (0, T, .10, .008), (-T, 0, .008, .10), (T, 0, .008, .10)): cx(x, y, 0, w, d, .16, 'fitaO', .002)
grupo = 'caixa_laco'
for g in range(0, 360, 60):
    a = math.radians(g + 20); u = np.array([math.cos(a), math.sin(a), 0]); la = np.cross([0, 0, 1], u); q_ = np.array([0, 0, .01]); P = p.curva([q_, q_ + u * .10 + [0, 0, .13], q_ + u * .225 + [0, 0, .135], q_ + u * .235 + [0, 0, .06], q_ + u * .11 + [0, 0, .015], q_], 26); add(p.grade('laco', [[tuple(c + la * s * (.018 + .030 * math.sin(t * math.pi) ** .6)) for s in (-1, -.5, 0, .5, 1)] for t, c in zip(L(0, 1, 26), P)], M['fitaO'], False, 1)); G[grupo][-1].modifiers.new('e', 'SOLIDIFY').thickness = .004
for a in (.5, 2.4, 3.9): u = np.array([math.cos(a), math.sin(a), 0]); la = np.cross([0, 0, 1], u); P = p.curva([(0, 0, .012), u * .16 + [0, 0, .035], u * .30 + [0, 0, .012], u * .39 + [0, 0, .010]], 16); add(p.grade('ponta', [[tuple(c + la * s * .030) for s in (-1, 0, 1)] for c in P], M['fitaO'], False, 1)); G[grupo][-1].modifiers.new('e', 'SOLIDIFY').thickness = .004
o = almofada(.085, .085, .075, 0, 2, 12); o.data.materials[0] = M['fitaO']; o.location = (0, 0, .055)

# ================= trenzinho (trilho já na posição do escritório, em volta da árvore) =================
grupo = 'trem_trilho'; C0 = np.array([.80, 2.95]); RX, RY = .70, .66
def tr(a, d=0):
    f = lambda a: np.array([math.copysign(abs(math.cos(a)) ** .8, math.cos(a)) * RX, math.copysign(abs(math.sin(a)) ** .8, math.sin(a)) * RY]); t = f(a + .01) - f(a - .01); t /= np.linalg.norm(t); return C0 + f(a) + np.array([t[1], -t[0]]) * d, t
for d in (-.026, .026): add(p.tubo('trilho', [(*tr(a, d)[0], .020) for a in L(0, 2 * np.pi, 121)], .0042, M['ferro'], 6, fechado=False))
for k in range(84): q_, t = tr(k / 84 * 2 * math.pi + .02); cx(q_[0], q_[1], .002, .012, .080, .011, 'trilho', .002, math.degrees(math.atan2(t[1], t[0])), 1)
def roda(x, y, r, m='ferro'): o = cil(0, 0, 0, r, .010, m, 20); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, y + .005, r); o = cil(0, 0, 0, r * .35, .014, 'ouro', 12); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x, y + .007, r)
def deitado(x, z, r, c, m): o = cil(0, 0, 0, r, c, m, 28); o.rotation_euler = (0, math.radians(90), 0); o.location = (x, 0, z)
grupo = 'trem_loco'; cx(0, 0, .026, .200, .062, .014, 'ferro', .003); deitado(-.015, .078, .032, .105, 'trem2'); deitado(.082, .078, .034, .012, 'ouro'); deitado(.020, .078, .0335, .008, 'ouro'); cx(-.062, 0, .040, .070, .074, .075, 'trem1', .005); cx(-.062, 0, .118, .088, .090, .010, 'trem2', .004); cx(-.062, 0, .080, .040, .0755, .028, 'fosco', .002)
torno(.060, 0, .104, ((.0001, 0), (.010, 0), (.010, .026), (.018, .042), (.018, .048), (.012, .048), (.0001, .040)), 'fosco', 20); torno(.018, 0, .106, ((.0001, 0), (.012, 0), (.011, .012), (.0001, .018)), 'ouro', 16); o = almofada(.018, .018, .018, 0, 2, 8); o.data.materials[0] = M['luzinha']; o.location = (.100, 0, .092); cx(.104, 0, .010, .016, .070, .020, 'trem1', .004)
for s in (-1, 1): roda(.055, s * .034, .020); roda(.012, s * .034, .020); roda(-.055, s * .034, .025, 'trem1'); tb([(.055, s * .044, .020), (-.055, s * .044, .025)], .003, 'ouro', 6, 3)
for q_, m in (('trem_vagao1', 'trem1'), ('trem_vagao2', 'trem2')):
    grupo = q_; cx(0, 0, .026, .150, .060, .010, 'ferro', .002); cx(0, 0, .036, .150, .074, .006, m, .002); [cx(0, s * .035, .036, .150, .006, .045, m, .002) for s in (-1, 1)]; [cx(s * .072, 0, .036, .006, .074, .045, m, .002) for s in (-1, 1)]; [cx(0, s * .0385, .072, .154, .002, .006, 'ouro', 0) for s in (-1, 1)]
    for s in (-1, 1): roda(.045, s * .034, .017); roda(-.045, s * .034, .017)
    i = marca(); presente(-.034, 0, .042, .056, .054, .060, 6, 'papelC' if m == 'trem1' else 'papelR', 'fitaV' if m == 'trem1' else 'fitaO'); presente(.034, .002, .042, .052, .050, .046, -8, 'papelV' if m == 'trem1' else 'papelK', 'fitaO')

# ================= saída =================
sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = 0; J = {}
for g_, l_ in G.items():
    bpy.context.view_layer.update()
    for o in l_:
        if o.data.users > 1: o.data = o.data.copy()
        uv = o.data.uv_layers
        if not uv: uv.new(name='UVMap')
        while len(uv) > 1: uv.remove(uv[-1])
        uv[0].name = 'UVMap'
        for m in list(o.modifiers): bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=m.name)
    o = J[g_] = p.juntar(g_, l_); o.name = g_; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); print('GRUPO', g_, sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
def desvira(o, mats, eixo):  # discos planos: garante a face voltada para quem olha (a luz assada só vale na frente)
    me = o.data; ok = {i for i, m in enumerate(me.materials) if m in [M[k] for k in mats]}
    for f_ in me.polygons:
        if f_.material_index in ok and f_.normal.dot(Vector(eixo)) < -.5 and len(f_.vertices) < 5: f_.flip()
    me.update()
desvira(J['camarim'], ('tapete', 'tapeteM'), (0, 0, 1))
def desvira_quadro(o):
    for f_ in o.data.polygons:
        c = f_.center
        if c.y > PY - .06 and abs(c.x + .52) < .42 and abs(c.z - 2.42) < .42 and f_.normal.y > .5: f_.flip()
    o.data.update()
desvira_quadro(J['camarim'])
def so(*n):
    for g_, o in J.items(): o.hide_render = g_ not in n
ls = []
def area(loc, alvo, sx, sy, pot, c): l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = pot; l.color = c; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); ls.append(o)
area((0, -1, 4.3), (0, -.6, 0), 7, 3, 190, (1, .90, .76)); area((-4.5, -5, 3.6), (0, 1.5, 1), 2.4, 2, 170, (1, .88, .72)); area((4.5, -4, 3.2), (1, 2, 1), 2, 2, 90, (1, .93, .84)); area((-2.35, 1.95, 1.45), (-2.35, 0, 1), 1.1, .9, 14, (1, .82, .58))
so('camarim'); cena.camera((-.9, -9.2, 1.27), (-.9, 0, .92), 24 / 2 / math.tan(math.radians(24)) * 0 + 47.5)
if MODO == 'ver':
    cena.render(S + '/n1.png', 1200, 675, 32); [setattr(o, 'hide_render', True) for o in ls]; area((2.5, -4, 6.0), (0, 0, 1.1), 1, 1, 420, (1, .84, .64)); area((-5, -5, 4), (0, 2, 1), 2, 2, 130, (1, .86, .7)); so('sorteio', 'caixa_corpo', 'caixa_tampa', 'caixa_laco')
    for n_, z in (('caixa_corpo', 1.05), ('caixa_tampa', 1.05 + HB - .12), ('caixa_laco', 1.05 + HB + .04)): J[n_].location.z = z
    cena.camera((.6, -6.2, 2.7), (0, 0, 1.45), 47.5); cena.render(S + '/n2.png', 1200, 675, 32)
    so('trem_trilho', 'trem_loco', 'trem_vagao1', 'trem_vagao2'); J['trem_loco'].location = (1.0, 2.22, .022); J['trem_vagao1'].location = (.80, 2.22, .022); J['trem_vagao2'].location = (.60, 2.22, .022); area((0, 1, 1.6), (.8, 2.5, 0), .6, .6, 24, (1, .9, .8)); cena.camera((1.3, 1.4, .55), (.82, 2.4, .05), 50); cena.render(S + '/n3.png', 1000, 560, 32)
else:
    o = J['camarim']; n = o.data.uv_layers.new(name='Luz'); o.data.uv_layers.active = n; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=False, margin_method='FRACTION', margin=.0012); bpy.ops.object.mode_set(mode='OBJECT')
    src = open('arte3d/assar.py', encoding='utf8').read(); i = src.index('def denoise'); exec(src[i:src.index('cena.camera(*CAM)')])
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 6; sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; sc.render.bake.margin = 6; im = bpy.data.images.new('luz', 2048, 2048, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Linear Rec.709'
    for m in o.data.materials: t_ = m.node_tree.nodes.new('ShaderNodeTexImage'); t_.image = im; m.node_tree.nodes.active = t_; t_.name = 'ALVO'
    sc.cycles.samples = 96; sc.cycles.use_denoising = False; bpy.ops.object.bake(type='DIFFUSE')
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['ALVO'])
    a = np.empty(2048 ** 2 * 4, np.float32); im.pixels.foreach_get(a); r_ = a.reshape(-1, 4)[:, :3]; print('LUZ média', r_[r_.sum(1) > 0].mean(), 'p99', np.percentile(r_, 99)); r_ *= .5; np.clip(r_, 0, 1, r_); im.pixels.foreach_set(a); im.update(); denoise(im, S + '/web/luz_camarim.jpg')
    for o in J.values(): o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True
    bpy.ops.object.select_all(action='DESELECT'); [(setattr(o, 'hide_render', False), o.select_set(True)) for o in J.values()]
    bpy.ops.export_scene.gltf(filepath=S + '/cenas_bruto.glb', use_selection=True, export_format='GLB', export_yup=True, export_animations=False, export_image_format='AUTO'); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('../entrega/cenas.blend')); print('PRONTO')
