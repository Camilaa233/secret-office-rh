# Natal no escritório: árvore, presentes, correio, relógio, guirlandas, café com croissants. Executado dentro de escritorio.py.
M.update(agulha=mat('Agulha', '#2c5a38', .7), agulha2=mat('AgulhaClara', '#47784a', .7), bola1=mat('BolaVermelha', '#a3242a', .22, .25), bola2=mat('BolaDourada', '#d6a64a', .24, .8), bola3=mat('BolaCreme', '#f1e4cf', .3), luzinha=mat('Luzinha', '#ffd48a', .4), fitaV=mat('FitaVermelha', '#a8272d', .38), fitaO=mat('FitaDourada', '#cfa04a', .32, .6), papelV=mat('PapelVerde', '#2f4b3a', .6), papelC=mat('PapelCreme', '#efe2cb', .65), papelR=mat('PapelVinho', '#8e2a2e', .6), papelK=mat('PapelKraft', '#b98a58', .8), correio=mat('CorreioVermelho', '#b3262b', .32), massa=mat('Croissant', '#c9853a', .55), miolo=mat('MioloArvore', '#1b3b26', .95), neve=mat('Neve', '#fbfaf7', .85), visorR=mat('Mostrador', '#faf6ec', .5), la=mat('LaVermelha', '#a8272d', .95))
b = bsdf(M['luzinha']); b.inputs['Emission Color'].default_value = (1, .70, .32, 1); b.inputs['Emission Strength'].default_value = 5
grupo = 'natal'; rn = np.random.default_rng(12)
def ramos(nome, lista, m, dens=44, comp=.052):  # lista de curvas (ramos); cada ramo recebe agulhas dos dois lados
    V = []; F = []
    for P, alc in lista:
        P = p.curva(P, 12); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        for k in range(int(dens * (.55 + 1.1 * max(0, alc - .75) / .45))):
            t = rn.random() ** .8 * 11; i = min(int(t), 10); o = P[i] + (P[i + 1] - P[i]) * (t - i); d = T[i] * .55 + rn.normal(size=3) * .62; d /= np.linalg.norm(d); L_ = comp * alc * rn.uniform(.7, 1.2); s_ = np.cross(d, rn.normal(size=3)); s_ *= .0022 / (np.linalg.norm(s_) + 1e-6); j = len(V); V += [o - s_, o + s_, o + d * L_ + s_ * .4, o + d * L_ - s_ * .4]; F.append((j, j + 1, j + 2, j + 3))
    return add(p.obj(nome, V, F, M[m], liso=False))
def bola(x, y, z, r, m): 
    torno(x, y, z - r, [(max(.0001, math.sin(a) * r), r - math.cos(a) * r) for a in L(0, math.pi, 9)], m, 14); cil(x, y, z + r * .92, r * .22, r * .3, 'ouro', 8)
def arvore(x, y, h):
    cil(x, y, 0, .035, h * .9, 'pinha', 10, .012); escuro = []; claro = []; pontas = []; n = 250
    for k in range(n):
        t = (k / n) ** .86; z = .24 + t * (h - .34); R = (1 - t) ** .92 * h * .315 + .035; a = k * 2.39996; d = np.array([math.cos(a), math.sin(a), 0]); R *= rn.uniform(.86, 1.06); c = np.array([x, y, z]); P = [c, c + d * R * .5 + [0, 0, .03], c + d * R + [0, 0, -.05 * (1 - t) - .01]]; (claro if k % 3 == 0 else escuro).append((P, .75 + .45 * (1 - t)))
        add(p.tubo('galho', p.curva(P, 5), np.linspace(.006, .002, 5), M['pinha'], 3)); pontas.append((P[2], t))
    ramos('arv', escuro, 'agulha', 84, .072); ramos('arv', claro, 'agulha2', 84, .068)
    for z0, r0, z1 in ((.20, .40, .70), (.48, .345, 1.0), (.80, .27, 1.3), (1.10, .19, 1.58), (1.38, .12, 1.85)): add(p.grade('miolo', [[(x + math.cos(a) * r_ * (1 + .22 * (i % 2)), y + math.sin(a) * r_ * (1 + .22 * (i % 2)), z_ + .035 * (i % 2)) for i, a in enumerate(L(0, 2 * np.pi, 26, endpoint=False))] for z_, r_ in ((z0, r0), (z1, .01))], M['miolo'], True))
    for k, (q_, t) in enumerate(pontas):
        if k % 5 == 0 and t < .95: bola(q_[0], q_[1], q_[2] - .035, .030 - .010 * t, ('bola1', 'bola2', 'bola3', 'bola1')[k // 5 % 4])
        elif k % 2 == 1: torno(q_[0], q_[1], q_[2] + .006, ((.0001, 0), (.0065, .006), (.0001, .016)), 'luzinha', 6)
    sp = []
    for t in L(0, 1, 150): a = t * 2 * math.pi * 6; R = (1 - t) ** .92 * h * .30 + .03; sp.append((x + math.cos(a) * R, y + math.sin(a) * R, .30 + t * (h - .50) + .012 * math.sin(a * 5)))
    add(p.tubo('fita', sp, .011, M['fitaO'], 4, achat=.25))
    pts = [(math.cos(math.pi / 2 + i * math.pi / 5) * (.085 if i % 2 == 0 else .036), math.sin(math.pi / 2 + i * math.pi / 5) * (.085 if i % 2 == 0 else .036)) for i in range(10)]; V = [(x + a, y, h + .0 + b_) for a, b_ in pts] + [(x, y - .022, h + .0), (x, y + .022, h + .0)]; add(p.obj('estrela', V, [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)], M['ouro'], liso=False))
    torno(x, y, 0, ((.0001, .0), (.15, 0), (.17, .20), (.155, .205), (.0001, .19)), 'papelK', 28)
def presente(x, y, z, w, d, h, ang, m, f):
    i = marca(); cx(0, 0, 0, w, d, h * .80, m, .004); cx(0, 0, h * .78, w + .010, d + .010, h * .22, m, .004); cx(0, 0, .001, .024, d + .013, h + .002, f, .001); cx(0, 0, .001, w + .013, .024, h + .002, f, .001)
    for s in (1, -1):
        for g in (0, 90): a = math.radians(g + 45); u = np.array([math.cos(a) * s, math.sin(a) * s, 0]); q_ = np.array([0, 0, h]); r = min(w, d) * .30; add(p.tubo('laco', p.curva([q_, q_ + u * r * .5 + [0, 0, r * .62], q_ + u * r + [0, 0, r * .42], q_ + u * r * .6 + [0, 0, r * .10], q_], 14), .012, M[f], 6, achat=.25, cima=np.tile(np.cross(u, [0, 0, 1]) * 0 + [0, 0, 1], (14, 1))))
    cil(0, 0, h, .010, .014, f, 10); girado(i, x, y, ang, z)
AX, AY = .62, 3.02; arvore(AX, AY, 1.92)
for a in ((1.12, 3.22, .24, .20, .20, 14, 'papelR', 'fitaO'), (.70, 2.50, .30, .22, .15, -12, 'papelV', 'fitaO'), (.36, 2.56, .18, .18, .24, 22, 'papelC', 'fitaV'), (1.20, 2.92, .20, .24, .14, 40, 'papelK', 'fitaV'), (1.34, 3.10, .13, .13, .12, 30, 'papelC', 'fitaO'), (.28, 2.92, .22, .18, .17, 60, 'papelR', 'fitaO')): presente(a[0], a[1], 0, *a[2:])
presente(.72, 2.49, .155, .16, .13, .10, 24, 'papelR', 'fitaO')
# caixa de correio vermelha
X, Y = 4.47, 3.14; cil(X, Y, 0, .13, .03, 'fosco', 32); cil(X, Y, .03, .030, .66, 'fosco', 16)
arc = [(-.14, 0), (.14, 0)] + [(math.cos(a) * .14, .16 + math.sin(a) * .13) for a in L(0, math.pi, 13)]; V = [(X + a, Y + s * .17, .68 + b_) for s in (-1, 1) for a, b_ in arc]; n = len(arc); add(p.obj('cx', V, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], M['correio'], liso=False))
cx(X, Y - .172, .80, .20, .010, .022, 'fosco', .003); cx(X, Y - .175, .835, .215, .022, .012, 'correio', .004); o = cx(X, Y - .1735, .705, .13, .003, .075, 'papel', .001)
for P in ([(X - .063, Y - .1765, .778), (X, Y - .1765, .738), (X + .063, Y - .1765, .778)],): add(p.tubo('env', P, .0018, M['verm'], 5))
o = cx(X + .02, Y - .185, .806, .13, .06, .003, 'papel', 0, 4); o.rotation_euler = (math.radians(12), 0, math.radians(3)); cil(X + .150, Y + .04, .80, .008, .14, 'ouro', 10); cx(X + .151, Y + .012, .91, .006, .07, .045, 'ouro', .002)
V = [[(X + math.cos(a) * (.146 + .006 * math.sin(v * 9 + a * 3)), Y + v * .176, .68 + .16 + math.sin(a) * (.140 + .006 * math.sin(v * 7 + a * 5))) for v in L(-1, 1, 10)] for a in L(.55, math.pi - .4, 16)]; add(p.espessura(p.grade('neve', V, M['neve'], inverter=True), .016, 1))
# relógio de parede entre as janelas
X, Z = 2.59, 2.02; i = marca(); torno(0, 0, 0, ((.0001, 0), (.165, 0), (.168, .018), (.155, .034), (.148, .022), (.0001, .022)), 'trilho', 44); torno(0, 0, .0222, ((.147, 0), (.0001, .0005)), 'visorR', 44)
for k in range(12): a = k * math.pi / 6; o = cx(math.sin(a) * .124, math.cos(a) * .124, .0228, .006 if k % 3 else .010, .022 if k % 3 else .030, .002, 'fosco', 0, -math.degrees(a))
cil(0, 0, .0228, .010, .010, 'ouro', 14); R = __import__('mathutils').Matrix.Translation((X, LY - .002, Z)) @ __import__('mathutils').Matrix.Rotation(math.radians(90), 4, 'X')
for o in G[grupo][i:]: bpy.context.view_layer.update(); o.matrix_world = R @ o.matrix_world
# guirlanda sobre as janelas e na bancada da esquerda
def guirlanda(P, n_bolas, comp=.050):
    C_ = p.curva(P, 60); segs = [([C_[i], C_[i + 2], C_[min(i + 4, 59)]], .9) for i in range(0, 56, 2)]; ramos('gui', segs, 'agulha', 70, comp); ramos('gui', segs[::2], 'agulha2', 60, comp)
    for k in range(n_bolas): q_ = C_[int((k + .5) / n_bolas * 59)]; bola(q_[0], q_[1] - .028, q_[2] - .022, .017, ('bola1', 'bola2', 'bola3')[k % 3])
    for k in range(n_bolas * 3): q_ = C_[int((k + .5) / (n_bolas * 3) * 59)]; torno(q_[0] + rn.uniform(-.01, .01), q_[1] - .036, q_[2] + rn.uniform(-.018, .018), ((.0001, 0), (.0055, .005), (.0001, .013)), 'luzinha', 6)
for a, c in JAN: guirlanda([(a - .05, LY - .045, 2.52), ((3 * a + c) / 4, LY - .05, 2.46), ((a + c) / 2, LY - .05, 2.50), ((a + 3 * c) / 4, LY - .05, 2.46), (c + .05, LY - .045, 2.52)], 9)
for x0, x1 in ((1.73, 2.45), (4.23, 4.91)): guirlanda([(x0, 3.70, 1.06), ((x0 + x1) / 2, 3.69, .965), (x1, 3.70, 1.06)], 7, .042)
# meias com o nome de cada um não: meias lisas na frente da bancada da esquerda
for k in range(4):
    x = 1.84 + k * .165; m = ('la', 'papelV', 'la', 'papelV')[k]; z = .90 - .012 * (1.5 - abs(k - 1.5)); add(p.tubo('meia', p.curva([(x, 3.700, z), (x, 3.700, z - .10), (x + .010, 3.700, z - .145), (x + .055, 3.700, z - .165)], 16), np.array([.034] * 9 + [.034, .035, .035, .034, .032, .026, .010]), M[m], 12, achat=.5, cima=np.tile([0, -1, 0], (16, 1)))); add(p.tubo('punhoM', [(x, 3.700, z - .012), (x, 3.700, z + .022)], .040, M['neve'], 14, achat=.55, cima=np.tile([0, -1, 0], (2, 1))))
# mesa da entrada: croissants, câmera e sino
X, Y = 2.98, 1.27; torno(X, Y, TZ, ((.0001, 0), (.055, 0), (.062, .004), (.105, .014), (.106, .017), (.060, .009), (.0001, .007)), 'creme', 40)
for k, (dx, dy, dz, a) in enumerate(((-.035, -.022, .010, 20), (.036, -.016, .010, -35), (.0, .036, .010, 80), (.002, .002, .040, 10))):
    t = L(-1, 1, 22); P = np.stack([np.sin(t * 1.9) * .036, -np.cos(t * 1.9) * .030 + .010, np.full(22, .016)], 1); r = .0170 * np.clip(1 - np.abs(t) ** 2.2, .25, 1) * (1 + .20 * np.abs(np.sin(t * 9))); i = marca(); add(p.tubo('cro', P, r, M['massa'], 12)); girado(i, X + dx, Y + dy, a, TZ + dz)
X, Y = 2.56, 1.28; i = marca(); cx(0, 0, 0, .125, .052, .078, 'fosco', .010, 0, 3); cx(-.0, 0, .076, .050, .040, .020, 'fosco', .006, 0, 3); o = torno(0, 0, 0, ((.0001, 0), (.033, 0), (.034, .030), (.036, .032), (.036, .052), (.030, .054), (.027, .046), (.0001, .044)), 'preto', 28); o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, -.024, .038); o = cil(0, 0, 0, .026, .002, 'agua', 24); o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, -.070, .038); cil(.045, 0, .078, .008, .008, 'cromo', 12); cx(0, 0, .056, .127, .054, .006, 'cromo', .001); girado(i, X, Y, -6, TZ)
X, Y = 3.62, 1.10; torno(X, Y, TZ, ((.0001, 0), (.044, 0), (.045, .008), (.0001, .010)), 'trilho', 28); torno(X, Y, TZ + .012, ((.040, 0), (.041, .003), (.034, .018), (.026, .034), (.010, .042), (.0001, .043)), 'ouro', 28); cil(X, Y, TZ + .054, .006, .012, 'ouro', 12)
# rádio antigo e luminária da Camila
i = marca(); cx(0, 0, 0, .24, .10, .145, 'trilho', .022, 0, 4); cx(-.045, -.051, .025, .115, .004, .095, 'papelC', .010, 0, 3); [cx(-.045, -.054, .034 + k * .013, .10, .002, .003, 'fosco', 0) for k in range(7)]
for z_ in (.045, .095): o = cil(0, 0, 0, .016, .012, 'ouro', 20); o.rotation_euler = (math.radians(90), 0, 0); o.location = (.068, -.050, z_)
tb([(.09, .02, .14), (.13, .02, .32)], .0016, 'cromo', 6, 3); girado(i, 1.96, 4.00, -12, TZ)
X, Y = 4.80, 6.46; cil(X, Y, TZ, .055, .014, 'ouro', 28); tb([(X, Y, TZ + .01), (X, Y, TZ + .22), (X - .03, Y, TZ + .32), (X - .10, Y, TZ + .345)], .006, 'ouro', 8, 18); o = torno(0, 0, 0, ((.018, .075), (.060, 0), (.057, 0), (.015, .072)), 'papelV', 28); o.location = (X - .11, Y, TZ + .27); o = almofada(.036, .036, .036, 0, 2, 8); o.data.materials[0] = M['tubo']; o.location = (X - .11, Y, TZ + .30)
# gorro e cabideiro no armário (camarim)
cx(2.56, LY - .512, .50, .05, .012, .05, 'ouro', .003); torno(2.56, LY - .535, .40, ((.0001, .0), (.050, .0), (.054, .02), (.046, .05), (.026, .12), (.006, .165), (.0001, .168)), 'la', 20); torno(2.56, LY - .535, .395, ((.044, 0), (.060, .004), (.060, .026), (.044, .030)), 'neve', 20)
