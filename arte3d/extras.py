# Peças do camarim modeladas sobre o corpo de cada pessoa (ficam escondidas até serem escolhidas). Executado dentro de pessoa.py.
def M2(nome, cor, rug=.8, normal=None, **k): m = mat(nome, '#ffffff', rug, **k); return texturizar(m, 'sarja_cor.png', normal, .7, tinta=lin(cor)) if normal else mat(nome + '_', cor, rug, **k)
mMalha = texturizar(mat('Malha', '#ffffff', .9), 'sarja_cor.png', 'algodao_normal.png', .5, tinta=lin('#a33d3d')); mMB = texturizar(mat('MalhaBarra', '#ffffff', .9), 'sarja_cor.png', 'algodao_normal.png', .5, tinta=lin('#a33d3d'))
mSaia = texturizar(mat('Saia', '#ffffff', .85), 'sarja_cor.png', 'algodao_normal.png', .4, tinta=lin('#a33d3d')); mPelo = mat('PeloNoel', '#fbf7ef', .95); mPeloS = mat('PeloSaia', '#fbf7ef', .95); mMeia = mat('Meia', '#5a3524', .8); mCintoN = mat('CintoNoel', '#17120f', .35); mFiv = mat('FivelaNoel', '#d9a441', .25, 1)
mCapuz = mat('Capuz', '#87936e', .9); mLapela = mat('Lapela', '#2b3445', .7); mCarcela = mat('Carcela', '#a33d3d', .9); mBotN = mat('BotaoExtra', '#d9b46a', .3, .6); mZig = mat('GolaDuende', '#a33d3d', .8); mCano = mat('Cano', '#6e3a1e', .42); mPeloB = mat('PeloBota', '#fbf7ef', .95)
EXTRA = []   # (nome, objetos, função de peso)
# --- malha de manga comprida: tronco até o quadril + braços até o punho
fa = [f.index for f in pele.data.polygons if (lambda k, c, z0, t: k in (259, 260, 263) or (k == 258 and c[2] > .735) or (k == 256 and c[2] > .735) or (k == 262 and t < .90) or (k == 6 and c[2] < 1.035))(int(fs[f.index]), cen(f), 0, np.mean([tb[v] for v in f.vertices]))]
ml, um = p.recorte('Malha', pele, fa, mMalha); N = p.normais(ml); V = p.coords(ml); bb = braco[um]; V = V + N * np.where(bb, .0135, .0165)[:, None]
m = ~bb & (V[:, 2] < .86); k = corpo.ss(V[:, 2], .90, .78) * m; c_ = np.hypot(V[:, 0], V[:, 1] - .004) + 1e-6; V[:, 0] *= 1 + .020 / c_ * k; V[:, 1] = .004 + (V[:, 1] - .004) * (1 + .020 / c_ * k)
p.mover(ml, V); p.alisar(ml, 9, .5); V = p.coords(ml); N = p.normais(ml); V += N * np.array([noise.noise(Vector((v[0] * 10, v[1] * 10, v[2] * 24))) for v in V])[:, None] * np.where(bb, .005, .003)[:, None]; p.mover(ml, V); ml = p.subdiv(ml, 1); p.uv_cilindro(ml, 7); EXTRA.append(('Malha', [ml], None))
BM = p.bvh([ml, calca]); BMM = p.bvh([ml])
def rm(a, z, bv=None): d = Vector((math.sin(a), -math.cos(a), 0)); h = (bv or BM).ray_cast(Vector((0, .004, z)) + d * .21, -d); return math.hypot(h[0][0], h[0][1] - .004) if h[0] else .12
AA = L(0, 2 * np.pi, 56, endpoint=False)
def volta(z, f, suav=6):
    r = np.array([rm(a, z) for a in AA])
    for _ in range(suav): r = np.maximum(r, (np.roll(r, 1) + np.roll(r, -1)) / 2)
    return np.array([(math.sin(a) * (q_ + f), .004 - math.cos(a) * (q_ + f), z) for a, q_ in zip(AA, r)])
HB = volta(.760, 0); esc_z = lambda P_, z: np.column_stack([P_[:, 0], P_[:, 1], np.full(len(P_), z)])
def anel_(perfil, base, m, nome): return p.grade(nome, [esc_z(base * [1, 1, 1] + np.column_stack([np.sin(AA), -np.cos(AA), np.zeros(56)]) * f, z) for f, z in perfil], m, True, 8, inverter=True)
barra_ = [anel_(((.000, .775), (.006, .772), (.0075, .755), (.0065, .735), (.002, .729), (-.006, .735)), HB, mMB, 'MalhaBarra')]; pelo = [p.tubo('PeloNoel', esc_z(HB + np.column_stack([np.sin(AA), -np.cos(AA), np.zeros(56)]) * .005, .742), .021 + .002 * np.sin(AA * 13), mPelo, 10, True)]
for s in (1, -1):  # punhos
    c, d, a, b = anel_punho(s, .90); ar = lambda f, u: [em_volta(c, a, b, g, f) + d * u for g in L(0, 2 * np.pi, 26, endpoint=False)]
    barra_.append(p.grade('MalhaBarra', [ar(*q_) for q_ in ((.012, -.030), (.0165, -.026), (.0165, -.006), (.012, .004), (.004, .002))], mMB, True, 8, inverter=s > 0)); pelo.append(p.tubo('PeloNoel', ar(.013, -.008), .0165, mPelo, 9, True))
def gola_anel(f, z, r, m, nome, ab=180, n=40):  # anel em volta do pescoço
    P = []
    for a in L(0, 2 * np.pi, n, endpoint=False): zz = z - .022 * math.exp(-(math.atan2(math.sin(a), math.cos(a)) / .9) ** 2); d = Vector((math.sin(a), -math.cos(a), 0)); h = BV.ray_cast(Vector((0, .008, zz)) + d * .2, -d); rr = math.hypot(h[0][0], h[0][1] - .008) if h[0] else .06; P.append((math.sin(a) * (rr + f), .008 - math.cos(a) * (rr + f), zz))
    return p.tubo(nome, P, r, m, 10, True, achat=1)
barra_.append(gola_anel(.008, 1.050, .0105, mMB, 'MalhaBarra')); EXTRA.append(('MalhaBarra', barra_, None)); EXTRA.append(('PeloNoel', pelo + [gola_anel(.012, 1.046, .0175, mPelo, 'PeloNoel')], None))
def frente(x, z, off, bv=BMM): h = bv.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return np.array(h[0] if h[0] else (x, -.10, z)) + [0, -off, 0]
# --- carcela com botões (cardigã, pijama), lapelas (blazer)
EXTRA.append(('Carcela', [p.espessura(p.grade('Carcela', [[frente(x, z, .0035) for x in (-.013, 0, .013)] for z in L(1.005, .735, 22)], mCarcela, False, 8, inverter=True), .003, 1)], None))
EXTRA.append(('BotaoExtra', [p.tubo('BotaoExtra', [frente(0, z, .006), frente(0, z, .009), frente(0, z, .0095)], [.0075, .007, .004], mBotN, 14) for z in (.97, .915, .86, .805, .755)], None))
lap = []
for s in (1, -1): lap.append(p.espessura(p.grade('Lapela', [[frente(s * (x0 + (x1 - x0) * u), z, .004 + .003 * math.sin(u * math.pi)) for u in L(0, 1, 6)] for z, x0, x1 in ((1.020, .030, .052), (1.0, .026, .064), (.975, .022, .074), (.968, .021, .058), (.93, .014, .050), (.88, .006, .030), (.845, .001, .010))], mLapela, False, 8, inverter=s > 0), .0035, 1))
EXTRA.append(('Lapela', lap, None))
peit = p.grade('Peitilho', [[frente(u * w, z, .0022) for u in L(-1, 1, 7)] for z, w in ((1.015, .030), (.985, .025), (.94, .016), (.89, .007), (.85, .001))], mat('Peitilho', '#f5ebdd', .8), False, 8, inverter=True); EXTRA.append(('Peitilho', [peit], None))
EXTRA.append(('Barriga', [p.grade('Barriga', [[frente(math.cos(a) * r * .072, .87 + math.sin(a) * r * .088, .003 + .006 * (1 - r * r)) for a in L(0, 2 * np.pi, 30, endpoint=False)] for r in (1, .8, .55, .3, .02)], mat('Barriga', '#f0dfc4', .95), True, 8)], None))
# --- capuz caído nas costas, gola de duende, cinto
cz_ = []
for k, (f, z, r) in enumerate(((.016, 1.040, .020), (.030, 1.028, .022))): cz_.append(gola_anel(f, z, r, mCapuz, 'Capuz'))
V = []
for v in L(0, 1, 9):
    ln = []
    for u in L(-1, 1, 15): a = u * 1.25; w = .098 * math.cos(v * 1.25); ln.append((math.sin(a) * w, .060 + .055 * math.sin(v * math.pi) * math.cos(a) + .022 * math.cos(a), 1.040 - v * .165))
    V.append(ln)
cz_.append(p.espessura(p.grade('Capuz', V, mCapuz, False, 8), .010, 0)); EXTRA.append(('Capuz', cz_, None))
zg = []
for k in range(10):
    a0 = k * 2 * np.pi / 10; tri_ = []
    for v in L(0, 1, 6): tri_.append([(lambda a, r: (lambda q_: q_)((math.sin(a) * r, .008 - math.cos(a) * r, 1.050 - .012 * math.exp(-(math.atan2(math.sin(a), math.cos(a)) / .9) ** 2) - v * .055)))(a0 + (u * (1 - v) * .31), .070 + v * .062 * (1.35 if abs(math.sin(a0)) > .5 else .85)) for u in L(-1, 1, 5)])
    g_ = np.array(tri_)
    for i in np.ndindex(g_.shape[:2]):
        n = BMM.find_nearest(Vector(g_[i]))
        if n[0] and (Vector(g_[i]) - n[0]).dot(n[1]) < .006: g_[i] = np.array(n[0] + n[1] * .006)
    zg.append(p.espessura(p.grade('GolaDuende', g_, mZig, False, 8, inverter=True), .004, 0)); zg.append(p.tubo('GolaDuende', [g_[-1][2] - [0, 0, .002], g_[-1][2] - [0, 0, .008], g_[-1][2] - [0, 0, .013]], [.005, .007, .002], mBotN, 10))
EXTRA.append(('GolaDuende', zg, None))
CB = volta(.812, 0); EXTRA.append(('CintoNoel', [anel_(((.001, .830), (.006, .829), (.007, .812), (.006, .795), (.001, .794)), CB, mCintoN, 'CintoNoel')], None)); y0 = frente(0, .812, 0)[1] - .010; q_ = [(x * .026, y0, .812 + z * .022) for x, z in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))]; EXTRA.append(('FivelaNoel', [p.tubo('FivelaNoel', q_, .0042, mFiv, 8, True)], None))
# --- saia godê, barrado de pelo e meia-calça
SB = volta(.800, 0); RS = []
for v in L(0, 1, 18):
    z = .806 - .345 * v; onda = .010 * v ** 1.5; r0 = np.hypot(SB[:, 0], SB[:, 1] - .004); r1 = np.maximum(r0 + .008, np.array([rm(a, max(z, .50)) for a in AA]) * (v < .6) + .006 * (v < .6)) if v < .6 else r0; alvo_ = r0.mean() * .35 + r0 * .65 + .007 + .120 * (1 - (1 - v) ** 1.7); rr = np.maximum(np.minimum(r1, .165), alvo_) + onda * np.sin(AA * 9); RS.append([(math.sin(a) * q_, .004 - math.cos(a) * q_, z) for a, q_ in zip(AA, rr)])
RS = np.array(RS); RS[:, :, :2] = np.maximum.accumulate(np.abs(RS[:, :, :2]), 0) * np.sign(RS[:, :, :2]); sa = p.grade('Saia', RS, mSaia, True, 7, inverter=True); sa = p.espessura(sa, .004, 0); EXTRA.append(('Saia', [sa], 'saia')); EXTRA.append(('PeloSaia', [p.tubo('PeloSaia', RS[-1], .019, mPeloS, 9, True)], 'saia'))
fa = [f.index for f in pele.data.polygons if int(fs[f.index]) in (256, 257, 258, 288) or (int(fs[f.index]) in range(316, 323) and cen(f)[2] > .04)]; me_, _ = p.recorte('Meia', pele, fa, mMeia); V = p.coords(me_); s_ = np.where(V[:, 0] < 0, -1., 1.); V += p.normais(me_) * .0035; V[:, 0] += s_ * (FX - .104) * corpo.ss(V[:, 2], .5, .3); p.mover(me_, V); p.alisar(me_, 3); p.uv_cilindro(me_, 7); EXTRA.append(('Meia', [me_], 'perna'))
# --- cano das botas com barrado
for s, l in ((1, 'E'), (-1, 'D')):
    an = lambda pr: [[(s * FX + math.cos(a) * r, .008 + math.sin(a) * r * 1.04, z) for a in L(0, 2 * np.pi, 30, endpoint=False)] for r, z in pr]; R0 = max(.080, .076 * C['perna'] + .008)
    EXTRA.append(('Cano', [p.grade('Cano', an(((.050, .055), (.058, .080), (.066, .11), (R0 - .004, .17), (R0, .245), (R0 - .004, .249), (R0 - .010, .235))), mCano, True, 6, inverter=True)], 'pe' + l)); EXTRA.append(('PeloBota', [p.tubo('PeloBota', an(((R0 + .003, .240),))[0], .0165, mPeloB, 9, True)], 'pe' + l))
