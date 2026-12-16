# As outras salas do escritório, mapeadas pelo vídeo real (IMG_0494), com o Natal e os objetos das atividades.
# uso: blender -b --python arte3d/salas.py -- <pasta> <sala> <ver|assar>      eixos: x = largura, y = fundo, z = altura (metros)
import ast, sys, math
FONTE = open('arte3d/escritorio.py', encoding='utf8').read(); arv_ = ast.parse(FONTE); corte = FONTE[:FONTE.index('# ---------- arquitetura')].count('\n')
exec(compile(ast.Module([n for n in arv_.body if n.lineno <= corte], []), 'base', 'exec')); exec(compile(ast.Module([n for n in arv_.body if n.lineno > corte and isinstance(n, ast.FunctionDef)], []), 'moveis', 'exec'))
NAT = ast.parse(open('arte3d/natal.py', encoding='utf8').read()); exec(compile(ast.Module(NAT.body[:5] + [n for n in NAT.body[5:] if isinstance(n, ast.FunctionDef)], []), 'natal', 'exec'))
SALA = sys.argv[-2]; TZ = .74; lamp = []; ALT = 2.62; grupo = 'moveis'; G.clear(); JANELAS = []; rs = np.random.default_rng(21); rn = np.random.default_rng(12); Mx = __import__('mathutils').Matrix
def nova(k, cor, rug=.5, metal=0, tex=None, emis=0): M[k] = mat(k[0].upper() + k[1:], cor, rug, metal); (com_tex(M[k], tex) if tex and not emis else com_tex(M[k], emis=tex, forca=emis) if tex else 0); return M[k]
for _k, _a in (('foto1', 'quadro_cafe.jpg'), ('foto2', 'quadro_trigo.jpg')): M[_k] = com_tex(mat(_k.capitalize(), '#ffffff', .5), _a)
for k, c, r, me, t, e_ in (('laranjaP', '#ec6a14', .85, 0, 0, 0), ('placas', '#ffffff', .5, 0, 'placas.jpg', 0), ('xadrezV', '#ffffff', .9, 0, 'xadrez_v.jpg', 0), ('xadrezG', '#ffffff', .9, 0, 'xadrez_g.jpg', 0), ('madeiraP', '#ffffff', .38, 0, 'madeira.jpg', 0), ('listra', '#ffffff', .95, 0, 'listra.jpg', 0), ('retratoV', '#ffffff', .6, 0, 'retrato.jpg', 0), ('paisagem', '#ffffff', .6, 0, 'paisagem.jpg', 0),
    ('paes', '#ffffff', .4, 0, 'paes.jpg', 0), ('pistas', '#ffffff', .9, 0, 'pistas.jpg', 0), ('mural', '#ffffff', .9, 0, 'mural.jpg', 0), ('roletaD', '#ffffff', .5, 0, 'roleta.jpg', 0), ('advento', '#ffffff', .55, 0, 'advento.jpg', 0), ('setas', '#ffffff', .6, 0, 'setas.jpg', 0), ('telaoI', '#050505', .4, 0, 'telao.jpg', .9), ('pontoI', '#050505', .3, 0, 'ponto.jpg', .9), ('saidaI', '#050505', .4, 0, 'saida.jpg', .9),
    ('tijolo', '#f3efe8', .75, 0, 0, 0), ('faixa', '#25282c', .6, 0, 0, 0), ('porta', '#f4f0e8', .5, 0, 0, 0), ('vidroF', '#16261f', .10, 0, 0, 0), ('fosca', '#eeeae2', .7, 0, 0, 0), ('claraboia', '#fff8ec', .6, 0, 0, 0), ('vermelho', '#c4161c', .3, 0, 0, 0), ('aguaA', '#2f6fb4', .12, 0, 0, 0), ('eames', '#17181b', .34, 0, 0, 0), ('pau', '#c08a4e', .5, 0, 0, 0), ('pretoM', '#14110f', .25, 0, 0, 0), ('cortina', '#8d8782', .95, 0, 0, 0), ('inox', '#c6c8ca', .22, 1, 0, 0), ('folhaE', '#3d6b3a', .5, 0, 0, 0), ('folhaC', '#8fa65a', .5, 0, 0, 0), ('concreto', '#b9b5ac', .9, 0, 0, 0), ('toalhaV', '#12402c', .95, 0, 0, 0), ('gengibre', '#a9652c', .8, 0, 0, 0), ('glace', '#fffaf0', .45, 0, 0, 0), ('cofre', '#33383b', .32, .5, 0, 0), ('tapete', '#9c1f26', .98, 0, 0, 0), ('achado', '#e9b548', .22, .9, 0, 0), ('panettone', '#b06d32', .8, 0, 0, 0), ('azulU', '#2c4a78', .9, 0, 0, 0)): nova(k, c, r, me, t or None, e_)
bsdf(M['claraboia']).inputs['Emission Color'].default_value = (1, .96, .88, 1); bsdf(M['claraboia']).inputs['Emission Strength'].default_value = 1.0
arvore_base = arvore
def arvore(x, y, h):  # a árvore foi esculpida com 1,92 m: as outras são a mesma em outra escala
    i = marca(); arvore_base(0, 0, 1.92); bpy.context.view_layer.update(); k = h / 1.92
    for o in G[grupo][i:]: o.matrix_basis = Mx.Translation((x, y, 0)) @ Mx.Scale(k, 4) @ o.matrix_world
# ---------- arquitetura ----------
def parede(a, b, m='parede', vaos=()):  # de a até b com o interior à esquerda; vãos = (d0, d1, z0, z1) medidos a partir de a
    a, b = np.array(a, float), np.array(b, float); C = np.linalg.norm(b - a); u = (b - a) / C; xs = sorted({0, C, *[v[k] for v in vaos for k in (0, 1)]}); zs = sorted({0, ALT, *[v[k] for v in vaos for k in (2, 3)]}); V = [(*(a + u * x), z) for x in xs for z in zs]; n = len(zs)
    F = [(i * n + k, i * n + k + 1, (i + 1) * n + k + 1, (i + 1) * n + k) for i in range(len(xs) - 1) for k in range(n - 1) if not any(v[0] <= (xs[i] + xs[i + 1]) / 2 <= v[1] and v[2] <= (zs[k] + zs[k + 1]) / 2 <= v[3] for v in vaos)]
    o = add(p.obj('P', V, F, M[m], [(x, z) for x in xs for z in zs], liso=False)); nr = np.array(o.data.polygons[0].normal[:2]); 
    if nr @ np.array([-u[1], u[0]]) < 0: o.data.flip_normals()
    return o
def caixa(W, D, lums, m=('parede',) * 4, vaos=((),) * 4):  # piso, teto com luminárias embutidas, 4 paredes: frente(y=0), direita, fundo, esquerda
    global LX, LY; LX, LY = W, D; q = [(0, 0), (W, 0), (W, D), (0, D)]; add(p.obj('Piso', [(*a, 0) for a in q], [(0, 1, 2, 3)], M['piso'], [((a[0] * .707 - a[1] * .707) / 2.4, (a[0] * .707 + a[1] * .707) / 1.36) for a in q], liso=False))
    gx = sorted({0, W, *[a[0] + s * a[2] / 2 for a in lums for s in (-1, 1)]}); gy = sorted({0, D, *[a[1] + s * a[3] / 2 for a in lums for s in (-1, 1)]}); ng = len(gy)
    F = [(i * ng + k, i * ng + k + 1, i * ng + ng + k + 1, i * ng + ng + k) for i in range(len(gx) - 1) for k in range(ng - 1) if not any(abs((gx[i] + gx[i + 1]) / 2 - a[0]) < a[2] / 2 and abs((gy[k] + gy[k + 1]) / 2 - a[1]) < a[3] / 2 for a in lums)]
    o = add(p.obj('Teto', [(x, y, ALT) for x in gx for y in gy], F, M['teto'], [(x, y) for x in gx for y in gy], liso=False)); 
    if o.data.polygons[0].normal.z > 0: o.data.flip_normals()
    for a in lums: luminaria(*a)
    for k in range(4): parede(q[k], q[(k + 1) % 4], m[k], vaos[k])
    for k in range(4):  # rodapé com recorte nas portas
        a, b = np.array(q[k], float), np.array(q[(k + 1) % 4], float); C = np.linalg.norm(b - a); u = (b - a) / C; n = np.array([-u[1], u[0]]); x = 0
        for v in sorted([v for v in vaos[k] if v[2] < .01]) + [(C, C, 0, 0)]:
            if v[0] - x > .02: c = a + u * (x + v[0]) / 2 + n * .008; cx(c[0], c[1], 0, *((v[0] - x, .016) if abs(u[0]) > .5 else (.016, v[0] - x)), .08, 'rodape', .004)
            x = v[1]
def na(x, y, ang, f, z=0):  # constrói na origem (frente para -y) e leva ao lugar
    i = marca(); f(); bpy.context.view_layer.update(); girado(i, x, y, ang, z); bpy.context.view_layer.update()
    for o in G[grupo][i:]: o.matrix_basis = o.matrix_world.copy()
def placa(x, z, k, w=.36, y=-.062):  # k = posição no atlas
    c, l = k % 2 * .5, 1 - (k // 2 + 1) / 3; o = plano([(x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y, z + w / 2), (x - w / 2, y, z + w / 2)], 'placas'); u = o.data.uv_layers.active
    for i, (a, b) in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = (c + a * .5, l + b / 3)
def coroa(x, z, r=.17, y=-.075):  # guirlanda redonda de porta, com laço
    C_ = np.array([(x + math.cos(a) * r, y, z + math.sin(a) * r) for a in L(0, 2 * math.pi, 25)]); sg = [([C_[i], C_[(i + 1) % 24], C_[(i + 2) % 24]], 1.0) for i in range(24)]; ramos('cor', sg, 'agulha', 60, .05); ramos('cor', sg[::2], 'agulha2', 50, .05); add(p.tubo('cb', C_, .016, M['pinha'], 6))
    for k in range(9): a = k * 2 * math.pi / 9 + .3; bola(x + math.cos(a) * r, y - .03, z + math.sin(a) * r, .016, ('bola1', 'bola2', 'bola3')[k % 3])
    c = np.array([x, y - .035, z + r * .98])
    for s in (1, -1): add(p.tubo('l', p.curva([c, c + [s * .045, -.01, .04], c + [s * .085, 0, .012], c + [s * .05, -.008, -.018], c], 14), .013, M['fitaV'], 6, achat=.4, cima=np.tile([0, -1, 0], (14, 1)))); add(p.tubo('l', p.curva([c, c + [s * .02, -.005, -.06], c + [s * .045, 0, -.13]], 8), .012, M['fitaV'], 6, achat=.3, cima=np.tile([0, -1, 0], (8, 1))))
    bola(x, y - .042, z + r * .98, .015, 'fitaV')
def porta(x, y, ang, k=None, natal=True, w=.82, lado=1):  # porta branca com batente, puxador, dobradiças, placa laranja e guirlanda
    def f():
        for s in (-1, 1): cx(s * (w / 2 + .03), -.02, 0, .06, .07, 2.10, 'porta', .005)
        cx(0, -.02, 2.10, w + .12, .07, .06, 'porta', .005); cx(0, -.012, .008, w, .04, 2.09, 'porta', .003); X = lado * (w / 2 - .07)
        o = cil(0, 0, 0, .026, .012, 'inox', 20); o.rotation_euler = (math.radians(90), 0, 0); o.location = (X, -.032, 1.02); tb([(X, -.034, 1.02), (X, -.075, 1.02), (X - lado * .03, -.082, 1.02), (X - lado * .12, -.082, 1.02)], .009, 'inox', 8, 14); o = cil(0, 0, 0, .022, .010, 'inox', 20); o.rotation_euler = (math.radians(90), 0, 0); o.location = (X, -.032, .93)
        for z in (.25, 1.05, 1.85): cx(lado * (-w / 2 + .004), -.036, z, .022, .012, .09, 'cromo', .002)
        if k is not None: placa(0, 1.46, k, .40, -.0335)
        if natal: coroa(0, 1.80, .13, -.06)
    na(x, y, ang, f)
def split(x, y, ang, z=2.12, w=.86):
    def f(): cx(0, -.105, z, w, .20, .27, 'gelo', .03, 0, 4); cx(0, -.15, z - .006, w * .92, .10, .02, 'branco', .004); cx(0, -.2075, z + .075, w * .9, .004, .003, 'cinza', 0); cx(w * .40, -.2075, z + .10, .05, .004, .016, 'verde', .001)
    na(x, y, ang, f)
def moldura(x, y, ang, z, w, h, m, mol='fosco', b=.03):  # quadro na parede
    def f():
        plano([(-w / 2, -.018, z), (w / 2, -.018, z), (w / 2, -.018, z + h), (-w / 2, -.018, z + h)], m)
        for X, Z, W_, H_ in ((0, z - b, w + 2 * b, b), (0, z + h, w + 2 * b, b), (-w / 2 - b / 2, z, b, h), (w / 2 + b / 2, z, b, h)): cx(X, -.018, Z, W_, .036, H_, mol, .004)
    na(x, y, ang, f)
def janela(a, c, z0, z1, rolo=.30):  # vão na parede do fundo, persiana recolhida no alto
    D = LY; JANELAS.append((a, c, z0, z1))
    for P4 in ([(a, D, z0), (a, D + .14, z0), (a, D + .14, z1), (a, D, z1)], [(c, D + .14, z0), (c, D, z0), (c, D, z1), (c, D + .14, z1)], [(a, D, z0), (c, D, z0), (c, D + .14, z0), (a, D + .14, z0)], [(a, D + .14, z1), (c, D + .14, z1), (c, D, z1), (a, D, z1)]): plano(P4, 'rodape')
    for x in (a + .02, c - .02, (a + c) / 2): cx(x, D + .11, z0, .035, .03, z1 - z0, 'fosco', .003)
    for z in (z0, (z0 + z1) / 2, z1 - .04): cx((a + c) / 2, D + .11, z, c - a, .03, .04, 'fosco', .003)
    plano([(a - .05, D + .3, z0 - .05), (c + .05, D + .3, z0 - .05), (c + .05, D + .3, z1 + .05), (a - .05, D + .3, z1 + .05)], 'fora')
    for k in range(int(rolo / .011)): cx((a + c) / 2, D + .05, z1 - .03 - k * .011, c - a - .03, .035, .004, 'persiana', 0)
def eames(x, y, ang):  # concha preta com pés de madeira, da recepção
    def f():
        pf = p.curva([(-.215, .425, .150, .0), (-.20, .452, .195, .004), (-.08, .438, .222, .020), (.06, .428, .225, .045), (.15, .450, .222, .060), (.195, .520, .222, .058), (.225, .640, .215, .040), (.250, .760, .188, .020), (.262, .825, .135, .006), (.263, .840, .070, 0)], 30); V = []
        T = np.gradient(pf[:, :2], axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        for (y_, z_, h, e), t in zip(pf, T): V.append([(u * h, y_ - t[1] * e * abs(u) ** 2.6 * 1.0, z_ + t[0] * e * abs(u) ** 2.6) for u in L(-1, 1, 17)])
        add(p.espessura(p.grade('concha', V, M['eames'], False, 4), .007))
        for sx in (-1, 1):
            for sy in (-1, 1): tb([(sx * .10, sy * .09, .415), (sx * .205, sy * .20, .004)], L(.0145, .010, 10), 'pau', 10, 10); tb([(sx * .07, sy * .06, .425), (sx * .115, sy * .105, .37)], .005, 'fosco', 6, 3)
            tb([(sx * .135, -.125, .30), (sx * .165, .16, .19)], .0035, 'fosco', 5, 3); tb([(sx * .135, .125, .30), (sx * .165, -.16, .19)], .0035, 'fosco', 5, 3)
        for sy in (-1, 1): tb([(-.135, sy * .125, .30), (.165, sy * .16, .19)], .0035, 'fosco', 5, 3); tb([(.135, sy * .125, .30), (-.165, sy * .16, .19)], .0035, 'fosco', 5, 3)
    na(x, y, ang, f)
def fixa(x, y, ang, gorro=False):  # cadeira preta de quatro pés do treinamento
    def f():
        a = almofada(.45, .43, .065, 0, 3.4, 12); a.location = (0, 0, .455); e = almofada(.40, .30, .055, .03, 2.8, 12); e.rotation_euler = (math.radians(98), 0, 0); e.location = (0, .235, .80)
        for s in (-1, 1): tb([(s * .19, -.19, .42), (s * .205, -.205, .004)], .0105, 'fosco', 8, 3); tb([(s * .19, .19, .42), (s * .205, .235, .004)], .0105, 'fosco', 8, 3); tb([(s * .17, .16, .42), (s * .16, .235, .50), (s * .13, .255, .78)], .0105, 'fosco', 8, 10); tb([(s * .20, -.20, .20), (s * .20, .215, .20)], .006, 'fosco', 6, 3); tb([(s * .19, -.19, .42), (s * .19, .19, .42)], .009, 'fosco', 6, 3)
        for k in range(5): tb([(-.20, -.16 + k * .08, .20), (.20, -.16 + k * .08, .20)], .0035, 'fosco', 5, 3)
        if gorro: gorro_(.02, .25, .93)
    na(x, y, ang, f)
def gorro_(x, y, z, e=1.0, m='la'):
    c = [(x, y, z), (x, y + .005, z + .08 * e), (x + .03 * e, y, z + .16 * e), (x + .10 * e, y - .02, z + .17 * e), (x + .15 * e, y - .03, z + .10 * e)]; add(p.tubo('gor', p.curva(c, 22), np.interp(L(0, 1, 22), [0, .3, .7, 1], [.095 * e, .072 * e, .035 * e, .012 * e]), M[m], 16)); a = L(0, 2 * math.pi, 26); add(p.tubo('pelo', [(x + math.cos(t) * .098 * e, y + math.sin(t) * .098 * e, z + .004) for t in a], .022 * e, M['glace'], 9)); bola(x + .155 * e, y - .032, z + .085 * e, .027 * e, 'glace')
def extintor(x, y):
    torno(x, y, .06, ((.0001, 0), (.070, 0), (.076, .02), (.076, .38), (.060, .435), (.028, .46), (.024, .49), (.0001, .49)), 'vermelho', 26); cil(x, y, .55, .020, .045, 'fosco', 14); tb([(x, y, .60), (x + .09, y - .02, .635)], .008, 'fosco', 6, 4); tb([(x - .02, y, .58), (x - .12, y, .68), (x - .16, y, .52), (x - .10, y, .22), (x - .085, y, .12)], .009, 'fosco', 8, 20); add(p.tubo('a', [(x + math.cos(t) * .10, y + math.sin(t) * .10, .03) for t in L(0, 2 * math.pi, 22)], .004, M['inox'], 5))
    for k in range(3): t = k * 2.09; tb([(x + math.cos(t) * .10, y + math.sin(t) * .10, 0), (x + math.cos(t) * .08, y + math.sin(t) * .08, .16)], .004, 'inox', 5, 3)
    cx(x, y - .0765, .22, .075, .003, .12, 'papel', .001)
def toalha(x, y, w, d, z, m, cai=.22, rep=5.0):  # toalha que cai em ondas pelos quatro lados
    V = []; U = []; nx, ny, ab = 64, 44, 9; per = [(t, -1) for t in L(-1, 1, nx, endpoint=False)] + [(1, t) for t in L(-1, 1, ny, endpoint=False)] + [(-t, 1) for t in L(-1, 1, nx, endpoint=False)] + [(-1, -t) for t in L(-1, 1, ny, endpoint=False)]; n = len(per); ac = 0
    add(p.obj('tt', [(x + a * w / 2, y + b * d / 2, z) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], M[m], [(a * w / 2 * rep, b * d / 2 * rep) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], liso=False)); s = np.cumsum([0] + [math.hypot((per[(i + 1) % n][0] - per[i][0]) * w / 2, (per[(i + 1) % n][1] - per[i][1]) * d / 2) for i in range(n)])
    for j in range(ab):
        t = j / (ab - 1)
        for i in range(n + 1):
            a, b = per[i % n]; canto = min(1, max(0, (abs(a) + abs(b) - 1.80) / .20)); q = .006 + t * (.020 + .016 * math.sin(s[i] * 21) + .035 * canto); nn = np.array([a if abs(a) > .999 else 0, b if abs(b) > .999 else 0]); V.append((x + a * w / 2 + nn[0] * q, y + b * d / 2 + nn[1] * q, z - .004 * min(1, j) - t * (cai * (1 + .22 * canto)))); U.append((s[i] * rep, t * cai * rep))
    add(p.obj('tq', V, [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(ab - 1) for i in range(n)], M[m], U))
def achado(x, y, z, ang=20):  # croissant dourado escondido: sai em um arquivo separado, para sumir quando é encontrado
    global grupo; g_ = grupo; grupo = 'achado'
    def f(): t = L(-1, 1, 30); P = np.stack([np.sin(t * 1.9) * .050, np.cos(t * 1.9) * .042, np.full(30, .024)], 1); r = .025 * np.clip(1 - np.abs(t) ** 2.2, .22, 1) * (1 + .18 * np.abs(np.sin(t * 9))); add(p.tubo('cro', P, r, M['achado'], 14))
    na(0, 0, ang, f); bpy.context.view_layer.update()
    for o in G['achado']: o.location = (x, y, z); ACHADO.append((x, y, z))
    grupo = g_
ACHADO = []
def meias(P, n, e=1.0, d=-.012):  # varal de meias ao longo de uma reta
    a, b = map(np.array, P); u = (b - a) / np.linalg.norm(b - a); nr = np.array([u[1], -u[0], 0]); tb([a, (a + b) / 2 + [0, 0, -.03], b], .0035, 'pinha', 5, 16)
    for k in range(n):
        c = a + (b - a) * (k + .5) / n + [0, 0, -.02]; m = ('la', 'papelV', 'bola2')[k % 3]; Q = p.curva([c, c - [0, 0, .12 * e], c - [0, 0, .175 * e] + u * .012 * e, c - [0, 0, .195 * e] + u * .07 * e], 16); add(p.tubo('meia', Q, np.array([.034] * 9 + [.037, .038, .037, .035, .032, .026, .014]) * e, M[m], 10, achat=.5, cima=np.tile(nr, (16, 1)))); add(p.tubo('pun', [c + [0, 0, .004], c - [0, 0, .018 * e], c - [0, 0, .036 * e]], .041 * e, M['glace'], 12, achat=.55, cima=np.tile(nr, (3, 1))))
def varal_luz(P, n=40):
    C_ = p.curva(P, 70); add(p.tubo('fio', C_, .0028, M['folhaE'], 5))
    for k in range(n): q_ = C_[int((k + .5) / n * 69)]; torno(q_[0], q_[1], q_[2] - .030, ((.0001, 0), (.008, .008), (.0095, .016), (.005, .026), (.0001, .028)), 'luzinha', 7)
def monte(lista):
    for a in lista: presente(*a)
def sanseveria(x, y, h=.5):
    torno(x, y, 0, ((.0001, 0), (.09, 0), (.095, .02), (.135, .20), (.14, .21), (.125, .21), (.12, .18), (.0001, .175)), 'concreto', 30)
    for k in range(15): a = k * 2.4; r = .02 + .012 * (k % 5); hh = h * rs.uniform(.6, 1); t = rs.uniform(-.10, .10); P = p.curva([(x + math.cos(a) * r, y + math.sin(a) * r, .17), (x + math.cos(a) * (r + .03), y + math.sin(a) * (r + .03), .17 + hh * .5), (x + math.cos(a) * (r + .07) + t * .3, y + math.sin(a) * (r + .07), .17 + hh)], 12); add(p.tubo('f', P, np.interp(L(0, 1, 12), [0, .3, .8, 1], [.016, .026, .019, .001]), M['folhaE' if k % 3 else 'folhaC'], 6, achat=.14, cima=np.tile([math.cos(a), math.sin(a), 0], (12, 1))))
def panetone(x, y, z, e=1.0): torno(x, y, z, ((.0001, 0), (.062 * e, 0), (.066 * e, .075 * e), (.0001, .076 * e)), 'verm', 26); torno(x, y, z + .06 * e, ((.066 * e, 0), (.080 * e, .025 * e), (.076 * e, .060 * e), (.045 * e, .085 * e), (.0001, .092 * e)), 'panettone', 26); [bola(x + math.cos(k * 2.4) * .05 * e, y + math.sin(k * 2.4) * .05 * e, z + .133 * e, .006 * e, ('bola1', 'fitaV', 'bola2')[k % 3]) for k in range(9)]
def casinha(x, y, z, ang, e=1.0):  # casinha de gengibre
    def f():
        cx(0, 0, 0, .34 * e, .26 * e, .012, 'glace', .005); cx(0, 0, .012, .20 * e, .15 * e, .12 * e, 'gengibre', .004); h = .012 + .12 * e
        for s in (-1, 1): add(p.espessura(p.obj('tel', [(-.125 * e, s * .105 * e, h - .02 * e), (.125 * e, s * .105 * e, h - .02 * e), (.125 * e, 0, h + .10 * e), (-.125 * e, 0, h + .10 * e)], [(0, 1, 2, 3)], M['gengibre'], liso=False), .010, 0)); [bola(-.11 * e + k * .0275 * e, s * .106 * e, h - .012 * e, .010 * e, ('bola1', 'glace', 'fitaV')[k % 3]) for k in range(9)]; add(p.tubo('gl', p.curva([(-.125 * e + k * .025 * e, s * (.100 + .006 * (k % 2)) * e, h - .008 * e) for k in range(11)], 40), .008 * e, M['glace'], 7))
        for s in (-1, 1): add(p.obj('emp', [(s * .099 * e, -.075 * e, h), (s * .099 * e, .075 * e, h), (s * .099 * e, 0, h + .088 * e)], [(0, 1, 2)] if s > 0 else [(0, 2, 1)], M['gengibre'], liso=False))
        add(p.tubo('cum', [(-.125 * e, 0, h + .104 * e), (.125 * e, 0, h + .104 * e)], .010 * e, M['glace'], 8)); cx(0, -.077 * e, .012, .045 * e, .006, .075 * e, 'pinha', .002); [cx(s * .062 * e, -.077 * e, .055 * e, .036 * e, .005, .036 * e, 'luzinha', .002) for s in (-1, 1)]; pinheirinho(.13 * e, -.07 * e, .012, .10 * e)
    na(x, y, ang, f, z)
def biscoitos(x, y, z, n=9):
    torno(x, y, z, ((.0001, 0), (.10, 0), (.135, .014), (.136, .018), (.10, .006), (.0001, .005)), 'creme', 36)
    for k in range(n): a = k * 2.4; r = .028 * math.sqrt(k); i = marca(); cil(0, 0, 0, .030, .010, 'gengibre', 18); add(p.tubo('g', p.curva([(math.cos(t) * .019, math.sin(t) * .019, .0105) for t in L(0, 2 * math.pi, 8)], 16), .003, M['glace' if k % 2 else 'verm'], 5)); girado(i, x + math.cos(a) * r, y + math.sin(a) * r, k * 40, z + .007 + .009 * (k % 3))
exec(open('arte3d/salas_planta.py', encoding='utf8').read()); globals()['sala_' + SALA]()
bpy.context.view_layer.update(); exec(open('arte3d/salas_saida.py', encoding='utf8').read())
