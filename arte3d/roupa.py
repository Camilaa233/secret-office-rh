# Uniforme, sapatos e acessórios. Executado dentro de pessoa.py.
# ---------- camisa ----------
ant = {}  # eixo do braço
_D = [corpo.ANEIS[k] - np.array(v) for k, v in (('ombro', (.1424, .0146, .9735)), ('cotovelo', (.2214, .0166, .8554)), ('punho', (.2995, -.0128, .7089)))]
def eixo_braco(s): m = np.array([s, 1, 1]); return (np.array([.125, .01, 1.005]) + _D[0]) * m, (np.array([.2325, .019, .862]) + _D[1]) * m, (np.array([.312, -.002, .715]) + _D[2]) * m
MAN = C['manga']; HOMEM = C['masc'] > 0; FX = .104 + .018 * C['masc']; LB = C['ombro'] / .125; AV = C['roupa']
TG = lin('#6b341f') if MAN == 'polo' else lin(C['camisa']); mGola = texturizar(mat('Gola', '#ffffff', .8), 'sarja_cor.png', 'algodao_normal.png', .5, tinta=TG); mPunho = texturizar(mat('Punho', '#ffffff', .8), 'sarja_cor.png', 'algodao_normal.png', .5, tinta=TG); mBarra = texturizar(mat('Barra', '#ffffff', .82), 'sarja_cor.png', 'sarja_normal.png', .7, tinta=lin('#6e3a24')); mSola = mat('Sola', '#1d120d', .6)
def ao_longo(a, b): a, b = np.array(a), np.array(b); X = Q * np.where(Q[:, :1] < 0, [[-1, 1, 1]], [[1, 1, 1]]); return np.clip(((X - a) @ (b - a)) / ((b - a) @ (b - a)), -1, 2)
_o, _e, _w = eixo_braco(1); tb = np.where(braco, ao_longo(_e, _w), -1); tu = np.where(braco, ao_longo(_o, _e), -1); CT = .60
def cen(f): return np.mean([Q[v] for v in f.vertices], 0)
cami = []; calc = []; visivel = []
for f in pele.data.polygons:
    k = int(fs[f.index]); c = cen(f); z0 = np.mean([P0[v][2] for v in f.vertices]); tt = np.mean([tb[v] for v in f.vertices])
    t2 = np.mean([tu[v] for v in f.vertices]); sh = k in (259, 260) or (k == 263 and (MAN == 'dobrada' or t2 < CT)) or (k == 258 and z0 > .985) or (k == 262 and tt < .13 and MAN == 'dobrada') or (k == 6 and c[2] < 1.035); ca = k in (256, 257, 288) and c[2] > .085 or (k == 258)
    if sh: cami.append(f.index)
    if ca: calc.append(f.index)
    if not ((k in (259, 260) and c[2] < 1.0) or (k == 263 and c[2] < 1.0 and (MAN == 'dobrada' or t2 < CT - .12)) or k in (256, 258) or (k == 262 and tt < .18 and MAN == 'dobrada') or (k == 257 and c[2] > .17) or 316 <= k <= 322): visivel.append(f.index)
camisa, uc = p.recorte('Camisa', pele, cami, mCamisa); N = p.normais(camisa); V = p.coords(camisa); bb = braco[uc]
busto = corpo.g(np.stack([np.abs(V[:, 0]), V[:, 1], V[:, 2]], 1), (.05, -.10, .90), (.07, .06, .05)); folga = np.where(bb, .015, .011) + .006 * np.exp(-((V[:, 2] - .80) / .03) ** 2)
V = V + N * folga[:, None]; p.mover(camisa, V); p.alisar(camisa, 5, .5); V = p.coords(camisa); N = p.normais(camisa)
dob = np.array([noise.noise(Vector((v[0] * 9, v[1] * 9, v[2] * 26))) * .55 + noise.noise(Vector((v[0] * 22 + 5, v[1] * 14, v[2] * 12))) * .45 for v in V])
am = np.where(bb, .0075, .004) + .004 * np.exp(-((V[:, 2] - .81) / .04) ** 2); V += N * (dob * am)[:, None]; p.mover(camisa, V); camisa = p.subdiv(camisa, 1); p.uv_cilindro(camisa, 7); tronco.append(camisa)
BC = p.bvh([camisa, corpo_ref])
for s in (1, -1):  # manga dobrada ou curta
    o, e, w = eixo_braco(s); d = (w - e) / np.linalg.norm(w - e); anel = []
    for t, r in (((CT - .16, .010), (CT - .15, .0165), (CT - .10, .0185), (CT - .01, .0185), (CT + .01, .016), (CT + .0, .010), (CT - .08, .006)) if MAN != 'dobrada' else ((.06, .012), (.055, .019), (.09, .022), (.19, .0225), (.31, .022), (.37, .020), (.38, .014), (.34, .006))):
        curta = MAN != 'dobrada'; d = (e - o) / np.linalg.norm(e - o) if curta else d; m = (np.abs((tu if curta else tb) - t) < .1) & braco & (np.sign(Q[:, 0]) == s); c = Q[m].mean(0); lin_ = []
        a = np.cross(d, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(d, a)
        for k in range(28): g = 2 * np.pi * k / 28; dr = a * math.cos(g) + b * math.sin(g); h = BV.ray_cast(Vector(c + dr * .10), Vector(-dr)); rr = (h[0] - Vector(c)).length if h[0] else .03; lin_.append(c + dr * (min(rr, .062 if curta or HOMEM else .042) + r + .0012 * math.sin(g * 3 + t * 9)))
        anel.append(lin_)
    cf = p.grade('Punho', anel, mPunho, True, 7, inverter=s > 0); p.alisar(cf, 2); tronco.append(p.subdiv(cf, 1))
# gola
pes = Vector((0, .0, 1.04)); 
for s in (1, -1):
    G = []
    for f in np.linspace(0, 1, 14):
        a = math.radians(9 + f * 171); d = np.array([s * math.sin(a), -math.cos(a), 0]); cz = 1.052 - .030 * math.exp(-(a / .8) ** 2) ; h = BV.ray_cast(Vector((0, .008, cz)) + Vector(d) * .2, Vector(-d)); r0 = math.hypot(h[0][0], h[0][1] - .008) if h[0] else .06
        ponta = math.exp(-(a / .55) ** 2); L = .040 + .034 * ponta; col = []
        for rr, zz in ((r0 + .006, cz - .012), (r0 + .0075, cz + .016), (r0 + .012, cz + .021), (r0 + .018, cz + .015), (r0 + .012 + L * .45, cz - L * .28), (r0 + .012 + L * .75, cz - L * .70)):
            q_ = np.array([0, .008, 0]) + d * rr; q_[2] = zz; q_[0] += s * ponta * max(0, (rr - r0 - .02)) * .55; n = BC.find_nearest(Vector(q_)); dn = (Vector(q_) - n[0]).dot(n[1])
            if dn < .0065: q_ = np.array(n[0] + n[1] * .0065)
            col.append(q_)
        G.append(col)
    gl = p.grade('Gola', np.transpose(np.array(G), (1, 0, 2)), mGola, False, 7, inverter=s < 0); p.alisar(gl, 2); gl = p.espessura(gl, .0035, 0); tronco.append(p.subdiv(gl, 1))

# ---------- calça ----------
calca, ul = p.recorte('Calca', pele, calc, mCalca); V = p.coords(calca); N = p.normais(calca); V += N * .011; s_ = np.where(V[:, 0] < 0, -1., 1.)
z = V[:, 2]; m = z < .50; cx = s_ * np.interp(z, [.06, .2, .34, .5], [FX, FX, FX * .95, .088 + .3 * (FX - .104)]); cy_ = np.interp(z, [.06, .2, .34, .5], [.006, .002, -.012, -.012]); dx, dy = V[:, 0] - cx, V[:, 1] - cy_; r = np.hypot(dx, dy) + 1e-6
alvo = np.interp(z, [.06, .2, .34, .50], list(np.array([.064, .066, .071, .076]) * C['perna'] * (1 + .10 * C['masc']))); k = corpo.ss(z, .52, .36); rn = r + (np.maximum(r, alvo) - r) * k; V[:, 0] = cx + dx / r * rn; V[:, 1] = cy_ + dy / r * rn
dob = np.array([noise.noise(Vector((v[0] * 8, v[1] * 8, v[2] * 22))) for v in V]); N = np.stack([dx / r, dy / r, np.zeros(len(r))], 1); V += N * (dob * (.0035 + .006 * np.exp(-((z - .13) / .05) ** 2) + .004 * np.exp(-((z - .34) / .05) ** 2)) * corpo.ss(z, .6, .4))[:, None]
p.mover(calca, V); p.alisar(calca, 5, .5); calca = p.subdiv(calca, 1); p.uv_cilindro(calca, 7); tronco.append(calca); BK = p.bvh([calca, camisa])
RB = .066 * C['perna'] * (1 + .10 * C['masc'])
for s in (1, -1):  # barra dobrada
    an = []
    for zz, dr in ((.128, .001), (.130, .0065), (.122, .0085), (.100, .0090), (.083, .0080), (.079, .003), (.083, -.004), (.110, -.004)): an.append([(s * FX + math.cos(g) * (RB + dr), .005 + math.sin(g) * (RB + dr), zz) for g in np.linspace(0, 2 * np.pi, 32, endpoint=False)])
    tronco.append(p.subdiv(p.grade('Barra', an, mBarra, True, 7, inverter=True), 1))

# ---------- avental ----------
CY = .004
def raio(az, z, bv=None): d = Vector((math.sin(az), -math.cos(az), 0)); h = (bv or BK).ray_cast(Vector((0, CY, z)) + d * .20, -d); return math.hypot(h[0][0], h[0][1] - CY) if h[0] and (h[0] - Vector((0, CY, z))).dot(d) > 0 else .08
AZ = np.linspace(math.radians(-112), math.radians(112), 65); ZS = np.linspace(.800, .470, 26); RR = np.array([[raio(a, z) for a in AZ] for z in ZS])
RR = np.minimum(RR, .20); RR = np.maximum.accumulate(RR, 0)
for _ in range(10): RR[:, 1:-1] = (RR[:, :-2] + 2 * RR[:, 1:-1] + RR[:, 2:]) / 4; RR[1:-1] = (RR[:-2] + 2 * RR[1:-1] + RR[2:]) / 4
def saia(a, z, off=0):  # a em radianos, z em metros
    i = np.clip(np.interp(a, AZ, np.arange(len(AZ))), 0, len(AZ) - 1.001); j = np.clip(np.interp(-z, -ZS, np.arange(len(ZS))), 0, len(ZS) - 1.001); i0, j0 = int(i), int(j); fi, fj = i - i0, j - j0
    r = (RR[j0, i0] * (1 - fi) + RR[j0, i0 + 1] * fi) * (1 - fj) + (RR[j0 + 1, i0] * (1 - fi) + RR[j0 + 1, i0 + 1] * fi) * fj; t = (.80 - z) / .33; r += .011 + .012 * t + .0035 * t * math.sin(a * 7 + .6) + off; return np.array([math.sin(a) * r, CY - math.cos(a) * r, z])
def faixa(nome, fn, us, vs, m, esp=.004, esc=7): o = p.grade(nome, [[fn(u, v) for u in us] for v in vs], m, False, esc, inverter=True); o = p.espessura(o, esp, 1); return o
if AV != 'cinto': tronco.append(faixa('Avental', saia, AZ, np.linspace(.800, .470, 26), mAvental, .0045))
BX = lambda z: np.interp(z, [.79, .985], [.098, .066]) * (1 + .7 * (LB - 1)); PB = {}
ZP = np.linspace(.785, .985, 18); UP = np.linspace(-1, 1, 25); YB = np.array([[(lambda h: h[0].y if h[0] else -.08)(BC.ray_cast(Vector((u * BX(z), -1, z)), Vector((0, 1, 0)))) for u in UP] for z in ZP])
YB[0] = [saia(math.atan2(u * BX(.785), .11), .785)[1] + .006 for u in UP]
for _ in range(60): YB[1:-1] = np.minimum(YB[1:-1], (YB[:-2] + YB[2:]) / 2); YB[:, 1:-1] = np.minimum(YB[:, 1:-1], (YB[:, :-2] + YB[:, 2:]) / 2)  # tecido esticado: não afunda
def peito(u, z, off=0): i = np.clip((u + 1) / 2 * 24, 0, 23.999); j = np.clip((z - .785) / .2 * 17, 0, 16.999); a, b = int(i), int(j); fi, fj = i - a, j - b; y = (YB[b, a] * (1 - fi) + YB[b, a + 1] * fi) * (1 - fj) + (YB[b + 1, a] * (1 - fi) + YB[b + 1, a + 1] * fi) * fj; return np.array([u * BX(z), y - .009 - off, z])
if AV == 'inteiro': tronco.append(faixa('Avental', peito, UP, np.linspace(.985, .785, 18), mAvental, .0045))
cos = lambda a, z: saia(a, min(z, .7999), .006) * [1, 1, 0] + [0, 0, z]
if AV != 'cinto': tronco.append(faixa('Avental', cos, np.linspace(math.radians(-112), math.radians(112), 60), (.812, .806, .790, .776, .770), mAvental, .004))
# bolsos
bolso = lambda a, z: saia(a, z, .0058); A0 = math.radians(37); 
if AV != 'cinto': tronco.append(faixa('Avental', bolso, np.linspace(-A0, A0, 30), np.linspace(.700, .535, 12), mAvental, .0035))
bp = lambda u, z: peito(u, z, .0055); 
if AV == 'inteiro': tronco.append(faixa('Avental', bp, np.linspace(-.56, .56, 14), np.linspace(.935, .855, 8), mAvental, .003))
def costura(fn, pts, off, passo=.0105):  # pespontos de verdade, um por um
    P = np.array([fn(a, z, off) if off is not None else fn(a, z) for a, z in pts]); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); out = []
    for q_ in np.arange(0, d[-1] - passo * .6, passo): tt = np.linspace(q_, q_ + passo * .62, 4); out.append(p.tubo('Costura', np.stack([np.interp(tt, d, P[:, i]) for i in range(3)], 1), .00095, mCostura, 5))
    return out
L = np.linspace; B_ = math.radians(108); sts = []
if AV != 'cinto': sts += costura(saia, [(a, .478) for a in L(-B_, B_, 90)], .0052) + costura(saia, [(-B_, z) for z in L(.765, .478, 30)], .0052) + costura(saia, [(B_, z) for z in L(.765, .478, 30)], .0052)
a1 = A0 - .03
if AV != 'cinto': sts += costura(saia, [(-a1, z) for z in L(.695, .541, 12)] + [(a, .541) for a in L(-a1, a1, 30)] + [(a1, z) for z in L(.541, .695, 12)], .0102) + costura(saia, [(a, .688) for a in L(-a1, a1, 30)], .0102)
if AV == 'inteiro': sts += costura(peito, [(-.94, z) for z in L(.82, .977, 14)] + [(u, .977) for u in L(-.94, .94, 16)] + [(.94, z) for z in L(.977, .82, 14)], .0052) + costura(peito, [(-.52, z) for z in L(.93, .86, 7)] + [(u, .86) for u in L(-.52, .52, 10)] + [(.52, z) for z in L(.86, .93, 7)], .0094)
if sts: tronco.append(p.juntar('Costura', sts))
# alças com botões dourados
for s in ((1, -1) if AV == 'inteiro' else ()):
    pts = []; nn = []
    i0 = peito(s * .82, .972, .003); pts.append(i0); nn.append((0, -1, 0))
    for a in np.linspace(math.radians(38), math.radians(150), 16):
        x = s * np.interp(a, [.66, 1.57, 2.62], [.066 * (1 + .7 * (LB - 1)), .084 * (1 + .5 * (LB - 1)), .050]); d = Vector((0, -math.cos(a), math.sin(a))); h = BC.ray_cast(Vector((x, .005, .90)) + d * .16, -d)
        if h[0]: pts.append(np.array(h[0] + d * .008)); nn.append(tuple(d))
    for zz, x in ((.90, .040), (.85, .032), (.805, .028)): h = BC.ray_cast(Vector((s * x, .5, zz)), Vector((0, -1, 0))); pts.append(np.array(h[0]) + [0, .008, 0]); nn.append((0, 1, 0))
    Pt = p.curva(pts, 50); Nn = p.curva(nn, 50); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True); T = np.gradient(Pt, axis=0); B = np.cross(T, Nn); B /= np.linalg.norm(B, axis=1, keepdims=True)
    al = p.grade('Avental', [Pt + B * w + Nn * h for w, h in ((-.0145, -.001), (-.0135, .002), (0, .0025), (.0135, .002), (.0145, -.001))], mAvental, False, 7, inverter=False); tronco.append(p.espessura(al, .003, 0))
    c = peito(s * .82, .965, .007); tronco.append(p.tubo('Ouro', [c, c + [0, -.002, 0], c + [0, -.0045, 0], c + [0, -.0052, 0]], [.0088, .0092, .0075, .003], mOuro, 18))
if AV != 'cinto':
    fx = lambda a, z: (lambda r: np.array([math.sin(a) * r, CY - math.cos(a) * r, z]))(raio(a, z) + .008); tronco.append(faixa('Avental', fx, np.linspace(math.radians(108), math.radians(252), 34), (.803, .791, .779), mAvental, .003))
    yc = fx(math.pi, .79)[1] + .004
    for s in (1, -1):
        lz = p.curva([(0, yc, .79), (s * .030, yc + .016, .806), (s * .062, yc + .014, .800), (s * .066, yc + .010, .782), (s * .034, yc + .004, .778), (0, yc, .788)], 30); tronco.append(p.tubo('Avental', lz, .0105, mAvental, 8, achat=.22, cima=np.tile([.0, .35, 1.], (30, 1)) * [1, 1, 0] + [0, 1, 0]))
        tl = p.curva([(0, yc, .788), (s * .018, yc + .012, .755), (s * .030, yc + .016, .70), (s * .036, yc + .018, .665)], 20); tronco.append(p.tubo('Avental', tl, L(.006, .012, 20), mAvental, 8, achat=.2, cima=np.tile([0, 1, .1], (20, 1))))
    tronco.append(p.tubo('Avental', [(0, yc + .0, .79), (0, yc + .007, .79), (0, yc + .012, .79)], [.011, .012, .007], mAvental, 12))
if AV == 'cinto':  # cinto com fivela dourada
    mCinto = mat('Cinto', '#4a2413', .42, Coat_Weight=.3); fx = lambda a, z: (lambda r: np.array([math.sin(a) * r, CY - math.cos(a) * r, z]))(raio(a, z) + .010)
    tronco.append(faixa('Cinto', fx, np.linspace(-math.pi, math.pi, 72), (.798, .791, .766, .759), mCinto, .005)); c = fx(0, .7785) + np.array([0, -.009, 0]); q_ = [(x * .021, 0, z * .0165) for x, z in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))]
    tronco.append(p.tubo('Ouro', np.array(q_) + c, .0032, mOuro, 8, True)); tronco.append(p.tubo('Ouro', [c + [-.002, -.001, 0], c + [.020, -.001, 0]], .0022, mOuro, 8))
# emblema bordado da Dona Deôla
mEmb = mat('Emblema', '#ffffff', .6); nt = mEmb.node_tree; ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = imagem(os.path.abspath('public/marca/emblema.png')); nt.links.new(ti.outputs[0], bsdf(mEmb).inputs['Base Color']); nt.links.new(ti.outputs[1], bsdf(mEmb).inputs['Alpha']); mEmb.surface_render_method = 'DITHERED'
def emblema(fn, u0, z0, r, off, eu): # disco sobre a superfície
    V = [[fn(u0 + (i / 8 - 1) * r * eu, z0 + (1 - j / 8) * r, off) for i in range(17)] for j in range(17)]; o = p.grade('Emblema', V, mEmb, inverter=True); l = o.data.uv_layers[0]
    for lo in o.data.loops: i = lo.vertex_index; l.data[lo.index].uv = ((i % 17) / 16, 1 - (i // 17) / 16)
    return o
if AV != 'cinto': tronco.append(emblema(saia, 0, .618, .042, .0112, 1 / .155))
if AV == 'inteiro' : tronco.append(emblema(peito, 0, .895, .026, .0098, 1 / .085))

if AV == 'cintura':  # crachá bordado na camisa
    def cracha(x, z, off): h = BC.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return np.array(h[0]) + [0, -off, 0]
    tronco.append(emblema(cracha, .058, .925, .0155, .0035, 1))
def botao(x, z, m, r=.0048): h = BC.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); c = np.array(h[0]); n = np.array(h[1]); n = n if n[1] < 0 else -n; return p.tubo('Botao', [c, c + n * .0022, c + n * .0030], [r, r * .95, r * .5], m, 12)
if AV != 'inteiro':  # botões à mostra
    for z in ((.985, .945, .905, .865, .825) if MAN != 'polo' else (1.0, .965)): tronco.append(botao(0, z, mBotao))
    if MAN == 'polo':
        V = []
        for z in np.linspace(1.022, .945, 8): V.append([(lambda h: np.array(h[0]) + [0, -.0030, 0])(BC.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))) for x in (-.013, 0, .013)])
        tronco.append(p.espessura(p.grade('Gola', V, mGola, False, 7, inverter=True), .003, 1))
if C['lenco']:  # gravatinha-laço marrom
    mLaco = texturizar(mat('LacoPescoco', '#ffffff', .6), 'sarja_cor.png', 'sarja_normal.png', .6, tinta=lin('#7a3d22')); h = BC.ray_cast(Vector((0, -1, 1.012)), Vector((0, 1, 0))); y0 = h[0].y - .016; zc = 1.012
    for s in (1, -1):
        lz = p.curva([(0, y0, zc), (s * .018, y0 - .004, zc + .012), (s * .040, y0 + .002, zc + .016), (s * .043, y0 + .004, zc - .013), (s * .018, y0 - .002, zc - .010), (0, y0, zc)], 26); tronco.append(p.tubo('Avental', lz, .0100, mLaco, 8, achat=.35, cima=np.tile([0, 1, 0], (26, 1))))
        tl = p.curva([(s * .003, y0, zc - .004), (s * .014, y0 - .003, zc - .028), (s * .020, y0 + .002, zc - .050)], 12); tronco.append(p.tubo('Avental', tl, np.linspace(.006, .011, 12), mLaco, 8, achat=.25, cima=np.tile([0, 1, 0], (12, 1))))
    tronco.append(p.tubo('Avental', [(0, y0 + .006, zc), (0, y0 - .004, zc), (0, y0 - .009, zc)], [.008, .0095, .006], mLaco, 12))
# ---------- sapatos e peito do pé ----------
pes_ = []
def bota(s):
    secs = []
    for y, w, zb, zt in ((.071, .001, .050, .060), (.069, .022, .022, .100), (.060, .038, .012, .125), (.040, .046, .010, .135), (.010, .047, .010, .135), (-.018, .046, .010, .120), (-.045, .047, .010, .098), (-.075, .052, .010, .086), (-.110, .057, .010, .082), (-.145, .056, .010, .076), (-.172, .046, .011, .064), (-.190, .026, .014, .044), (-.196, .008, .020, .032)):
        mid = (zb + zt) / 2; secs.append([(math.copysign(abs(math.sin(a)) ** .8, math.sin(a)) * w, y, mid + math.copysign(abs(math.cos(a)) ** .75, math.cos(a)) * (zt - zb) / 2) for a in np.linspace(0, 2 * np.pi, 26, endpoint=False)])
    o = [p.subdiv(p.grade('Sapato', secs, mSapato, True, 6, inverter=True), 1)]; cont = [(math.sin(a) * np.interp(-math.cos(a), [-1, -.3, .3, 1], [.045, .050, .060, .055]), -.066 - math.cos(a) * .142) for a in np.linspace(0, 2 * np.pi, 40, endpoint=False)]
    o.append(p.grade('Sola', [[(x * f, (y + .066) * f - .066, z) for x, y in cont] for f, z in ((.01, 0), (.97, 0), (1, .003), (1.0, .019), (.97, .023), (.01, .024))], mSola, True))
    cano = [[(math.cos(a) * r * 1.0, .020 + math.sin(a) * r * 1.02, z) for a in np.linspace(0, 2 * np.pi, 26, endpoint=False)] for z, r in ((.085, .049), (.135, .0485), (.155, .0500), (.158, .0470), (.140, .044))]; o.append(p.grade('Sapato', cano, mSapato, True, 6))
    ponte = lambda y: np.interp(-y, [-.03, .018, .045, .075, .11], [.135, .121, .099, .087, .083])
    for k in range(4): y = -.026 - k * .022; o.append(p.tubo('Cadarco', p.curva([(-.026, y, ponte(y) - .006), (0, y - .003, ponte(y) + .003), (.026, y, ponte(y) - .006)], 10), .0032, mCad, 6)); o.append(p.tubo('Cadarco', p.curva([(-.024, y, ponte(y) - .004), (0, y - .011, ponte(y - .011) + .004), (.024, y - .020, ponte(y - .02) - .004)], 10), .0028, mCad, 6))
    c = np.array(cont) * .985; c[:, 1] -= .001; o.append(p.tubo('CosturaBota', np.hstack([c, np.full((40, 1), .0245)]), .0017, mCB, 5, True))
    for q_ in o:
        V = p.coords(q_); r = math.radians(9 * s); X = V.copy(); X[:, 0] = V[:, 0] * math.cos(r) - V[:, 1] * math.sin(r) + s * FX; X[:, 1] = V[:, 0] * math.sin(r) + V[:, 1] * math.cos(r); p.mover(q_, X); pes_.append((q_, s))
mSalto = mSapato; mCad = mat('Cadarco', '#d2b48a', .8); mCB = mat('CosturaBota', '#c97a3e', .7); mSaltoSola = mat('SolaSalto', '#1d120d', .6); mPe = texturizar(mat('PelePe', '#ffffff', .48), vcor=True)
if C['sapato'] == 'bota' or modo == 'glb':
    mSapato = mat('Bota', '#6e3a1e', .42, Coat_Weight=.3)
    for s in (1, -1): bota(s)
    mSapato = mSalto
for s in ((1, -1) if C['sapato'] == 'salto' or modo == 'glb' else ()):
    secs = []; pele_pe = []
    for k, (y, w, zb, zt, ab) in enumerate(((.070, .016, .050, .098, 60), (.064, .027, .048, .104, 62), (.045, .033, .046, .100, 70), (.015, .031, .042, .084, 80), (-.020, .031, .032, .068, 84), (-.052, .036, .018, .056, 80), (-.074, .040, .010, .054, 64), (-.088, .042, .007, .054, 40), (-.097, .0425, .005, .054, 16), (-.106, .0425, .004, .053, 0), (-.130, .039, .003, .046, 0), (-.152, .029, .003, .034, 0), (-.166, .012, .006, .020, 0))):
        mid = (zb + zt) / 2; an = []
        for j in range(25): a = math.radians(ab + (360 - 2 * ab) * j / 24); x = math.sin(a) * w; zz = mid + math.copysign(abs(math.cos(a)) ** (.62 if math.cos(a) < 0 else .9), math.cos(a)) * (zt - zb) / 2; an.append((x, y, zz))
        secs.append(an)
    sp = p.grade('Sapato', secs, mSapato, False, 6, inverter=True); bm_ = p.bmesh.new(); bm_.from_mesh(sp.data); p.bmesh.ops.remove_doubles(bm_, verts=bm_.verts, dist=1e-5); bm_.to_mesh(sp.data); bm_.free(); sp = p.espessura(sp, .0035, 1); sp = p.subdiv(sp, 1)
    salto = p.grade('Sapato', [[(math.cos(g) * rx, y0 + math.sin(g) * ry, zz) for g in L(0, 2 * np.pi, 20, endpoint=False)] for zz, rx, ry, y0 in ((.050, .025, .027, .043), (.035, .019, .021, .046), (.012, .0155, .017, .048), (.0, .017, .0185, .048), (.0, .001, .001, .048))], mSapato, True, inverter=False)
    sola = p.grade('Sola', [[(x * w, y, zb - .001 - dz) for x in (-1, -.5, 0, .5, 1)] for y, w, zb, dz in ((-.160, .016, .003, .002), (-.130, .037, .002, .002), (-.1, .040, .003, .002), (-.06, .034, .014, .002), (-.02, .027, .030, .002), (.02, .026, .041, .002))], mSola); sola.data.materials[0] = mSaltoSola; sola = p.espessura(sola, .003)
    pp = p.curva([(0, .022, .20), (0, .022, .135), (0, .016, .098), (0, -.012, .070), (0, -.050, .046), (0, -.095, .030)], 22); pe = p.tubo('PelePe', pp, np.interp(L(0, 1, 22), [0, .3, .5, .75, 1], [.036, .032, .033, .033, .034]), mPe, 18, achat=.92, cima=np.tile([0, -1, .5], (22, 1))); p.pintar(pe, lin(C['pele']))
    for o in (sp, salto, sola, pe):
        V = p.coords(o); r = math.radians(7 * s); X = V.copy(); X[:, 0] = V[:, 0] * math.cos(r) - V[:, 1] * math.sin(r) + s * FX; X[:, 1] = V[:, 0] * math.sin(r) + V[:, 1] * math.cos(r); p.mover(o, X); pes_.append((o, s))
# pulseira ou relógio
def anel_punho(lado, u):
    o, e, w = eixo_braco(lado); c = Q[(np.abs(tb - u) < .06) & braco & (np.sign(Q[:, 0]) == lado)].mean(0); d = (w - e) / np.linalg.norm(w - e); a = np.cross(d, [0, 1, 0]); a /= np.linalg.norm(a); b = np.cross(d, a); return c, d, a, b
def em_volta(c, a, b, g, f): d_ = a * math.cos(g) + b * math.sin(g); h = BV.ray_cast(Vector(c + d_ * .12), Vector(-d_)); return c + d_ * ((min((h[0] - Vector(c)).length, .05) if h[0] else .028) + f)
if C['pulseira']: c, d, a, b = anel_punho(1, .92); tronco.append(p.tubo('Pulseira', [em_volta(c, a, b, g, .003) for g in L(0, 2 * np.pi, 30, endpoint=False)], .0024, mBrinco, 8, True))
if C['relogio'] or modo == 'glb':
    mRel = mat('Relogio', '#1b1b1d', .4); c, d, a, b = anel_punho(1, .84); an = [[em_volta(c, a, b, g, f) + d * q_ for g in L(0, 2 * np.pi, 32, endpoint=False)] for q_, f in ((-.010, .001), (-.009, .0045), (.009, .0045), (.010, .001))]; tronco.append(p.grade('Relogio', an, mRel, True, 4))
    g = math.pi * 1.5 if b[1] > 0 else math.pi * .5; g = min(L(0, 2 * np.pi, 60), key=lambda k: (a * math.cos(k) + b * math.sin(k)) @ np.array([-.75, .55, -.1])); q0 = em_volta(c, a, b, g, .003); n = a * math.cos(g) + b * math.sin(g); tronco.append(p.tubo('Relogio', [q0, q0 + n * .004, q0 + n * .009, q0 + n * .010], [.017, .019, .0185, .015], mRel, 24)); mV = mat('Visor', '#39434d', .12, Coat_Weight=1); tronco.append(p.tubo('Visor', [q0 + n * .0098, q0 + n * .0106], [.0145, .0140], mV, 24))

if modo == 'glb': exec(open('arte3d/extras.py', encoding='utf8').read())
exec(open('arte3d/pelefinal.py', encoding='utf8').read())
