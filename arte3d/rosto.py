# Rosto: cabeça nova (cabeca.py) colorida e vestida com olhos, cílios, sobrancelhas, dentes, óculos e brincos. Executado dentro de pessoa.py.
import cabeca, importlib; importlib.reload(cabeca); ss = cabeca.ss; U = cabeca.U; EZ = cabeca.EZ; masc = C['cilios'] == 0
_ant = p.subdiv(p.recorte('ant', pele, range(len(pele.data.polygons)), mPele)[0], 1); BA = p.bvh([_ant]); bpy.data.objects.remove(_ant)
def pescoco(a, z):  # raio do pescoço do corpo atual, medido de dentro para fora
    a = np.atleast_1d(a); z = np.broadcast_to(z, a.shape); out = []
    for a_, z_ in zip(a, z): d = Vector((math.cos(a_), math.sin(a_), 0)); h = BA.ray_cast(Vector((0, -.008, z_)), d); r = min(h[3] if h[0] is not None else .055, .072 + .05 * float(1 - ss(z_, 1.035, 1.060))); out.append((d.x * r, -.008 + d.y * r, z_))
    return np.array(out)
CAB = cabeca.Cabeca(QUEM, C['masc'], pescoco); VC, FC, IX = cabeca.malha(CAB, None, barba=C['barba'] == 'cheia'); R = cabeca.R
LG = CAB.f['larg'][0][1] * U / .1543
# ---------- pintura ----------
PELE = np.array(lin(C['pele'])); corC = np.tile(PELE, (len(VC), 1)); x_, y_, z_ = VC.T; ax_ = np.abs(x_); fr_ = ss(-y_, .02, .07)
def tom(c, w):
    global corC; c = np.array(lin(c)) if isinstance(c, str) else c; corC = corC + (c - corC) * np.clip(w, 0, 1)[:, None]
g2 = lambda cx, cz, rx, rz: np.exp(-(((ax_ - cx) / rx) ** 2 + ((z_ - cz) / rz) ** 2)) * fr_
som_ = esc(C['pele'], .80); tom(C['rubor'], .62 * g2(.100, CAB.zc + .020, .036, .026)); tom(C['rubor'], .42 * g2(0, CAB.nz, .020, .016)); tom(C['rubor'], .20 * g2(0, CAB.queixo + .02, .03, .016))
up, lo = CAB.palp(np.clip(ax_, CAB.ex - CAB.ew * .999, CAB.ex + CAB.ew * .999)); lat_ = ss(CAB.ew + .014 - np.abs(ax_ - CAB.ex), 0, .016)
tom(som_, (.42 if masc else .40) * lat_ * ss(z_ - up, -.001, .002) * (1 - ss(z_ - up, .008, .030)) * fr_); tom(esc(C['pele'], .62), .42 * lat_ * np.exp(-((z_ - up - .0095) / .0026) ** 2) * fr_)  # pálpebra e vinco
tom(som_, .40 * g2(CAB.ex * .42, EZ + .012, .017, .030)); tom(esc(C['pele'], .70), .40 * g2(.008, CAB.nz - .0135, .012 * CAB.nk, .0045)); tom(esc(C['pele'], .34), .80 * g2(.0078 * CAB.nk, CAB.nz - .0118 * CAB.nk ** .5, .0042 * CAB.nk, .0022))
zl = CAB.linha(x_); hu, hl = CAB.labios(x_); d_ = z_ - zl; bo_ = (y_ < -.10) & (ax_ < CAB.lc * 1.0); lab = np.where(d_ >= 0, 1 - ss(d_ - hu, -.0012, .0003), 1 - ss(-d_ - hl, -.0012, .0003)) * bo_ * ss(CAB.lc - ax_, 0, .003)
tom(C['labio'], (.60 if masc else .95) * lab); tom(esc(C['labio'], .80), .6 * lab * (d_ >= 0)); tom(esc(C['pele'], .40), .85 * np.exp(-(d_ / .0013) ** 2) * (ax_ < CAB.bw * 1.02) * (y_ < -.09)); tom(som_, .40 * g2(0, CAB.zm - CAB.ll - .006, .022, .005))
tom(som_, .75 * ss(-VC[:, 2], -1.115, -1.085) * ss(y_, -.14, -.08) * ss(z_, 1.068, 1.088))
corC[np.unique(IX['rima'])] = np.array(lin(esc(C['pele'], .66))); corC[np.unique(IX['boca'])] = lin('#3f1110')
cabObj = p.obj('Cabeca', VC, FC, mPele); p.pintar(cabObj, np.clip(corC, 0, 1)); orelhasO = []; LOBO = {}
for s in (1, -1):
    Vo, Fo, To, lb = cabeca.orelha(CAB, s, *C['orelhaN']); c_ = PELE + (np.array(lin(C['rubor'])) - PELE) * .28 + 0 * To[:, None]; c_ = np.tile(c_, (1, 1)); c_ = c_ + (np.array(lin(esc(C['rubor'], .72))) - c_) * (To * .75)[:, None]; o = p.obj('Orelha', Vo, Fo, mPele); p.pintar(o, c_); orelhasO.append(o); LOBO[s] = lb
V0c = VC.copy(); ABRE = CAB.abrir
sem = p.recorte('sc', corpo_ref, [f.index for f in corpo_ref.data.polygons if np.mean([corpo_ref.data.vertices[v].co.z for v in f.vertices]) < 1.07], mPele)[0]; BV = p.bvh([sem, cabObj]); bpy.data.objects.remove(sem); frentep = lambda x, z: (lambda h: np.array(h[0]) if h[0] is not None else CAB.frente(np.array([x]), np.array([z]))[0])(BV.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))))
# ---------- olhos ----------
olhos = []; EYE = {}; RI = CAB.f['iris']
for s, l in ((1, 'L'), (-1, 'R')):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=28, radius=R, location=(0, 0, 0)); o = bpy.context.object; o.name = 'Olho.' + l; bpy.ops.object.shade_smooth(); o.data.materials.append(mOlho); uv = o.data.uv_layers.active; ZI = .42 / RI
    for lo_ in o.data.loops: v = o.data.vertices[lo_.vertex_index].co; q_ = np.array([v.x, v.z]) / R * .5 * ZI; l_ = max(1e-6, np.hypot(*q_)); uv.data[lo_.index].uv = tuple(np.clip(.5 + (q_ if v.y < 0 else q_ / l_ * .46), .02, .98))  # o verso continua o branco do olho
    for v in o.data.vertices: f_ = 1 - .30 * float(ss(v.co.y / R, -.62, -.25)); v.co = v.co * f_  # a parte de trás encolhe para caber na cabeça
    c = CAB.olho * [s, 1, 1]; o.location = c; o.rotation_euler = (math.radians(-2.0 if not masc else -.5), 0, math.radians(-1.5 * s)); olhos.append(o); EYE[s] = c
bpy.context.view_layer.update()
def para_fora(o, d):  # garante que as faces olham para fora (o site não desenha o verso)
    m = o.data; n = np.empty(len(m.polygons) * 3); a = np.empty(len(m.polygons)); m.polygons.foreach_get('normal', n); m.polygons.foreach_get('area', a)
    if (n.reshape(-1, 3) @ np.array(d, float) * a).sum() < 0: m.flip_normals()
    return o
def fita_(nome, P, larg, alt, m, base=.0013, n=7, ponta=True):  # fita abaulada sobre a pele: P (x,z) na frente, larg meia-largura
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.stack([-T[:, 1], T[:, 0]], 1); G = []
    for i in range(len(P)):
        ln = []
        for k in np.linspace(-1, 1, n): q = P[i] + N[i] * larg[i] * k; b = frentep(q[0], q[1]); ln.append(b + np.array([0, -(base + alt[i] * math.sqrt(max(0, 1 - k * k)) ** 1.1) + (.0022 if abs(k) > .99 else 0), 0]))
        G.append(ln)
    return para_fora(p.grade(nome, G, m, False, 20), (0, -1, 0))
# ---------- cílios: linha da pálpebra, gatinho e fios ----------
FECHA = {}
for s in (1, -1):
    xs = np.linspace(CAB.ex - CAB.ew * .985, CAB.ex + CAB.ew * .9995, 40); t = np.linspace(0, 1, 40); up, lo = CAB.palp(xs); L3 = np.stack([xs, up], 1); w = (.0017 + .0044 * t ** 1.4) if not masc else .0014 + .0012 * np.sin(np.pi * t); N = np.stack([(xs - CAB.ex) / CAB.ew, np.maximum(up - EZ, .002) / CAB.eu], 1); N /= np.linalg.norm(N, axis=1, keepdims=True); G = []
    for k in np.linspace(-.35, 1, 6):
        q = L3 + N * (w * (2 * max(k, 0)))[:, None]; B = CAB.frente(q[:, 0] * s, q[:, 1]); B[:, 1] += -.0011 - .0012 * math.sin(math.pi * min(1, (k + .35) / 1.35)) + (.0035 if k < 0 else 0); 
        if k < 0: B[:, 2] -= .0004
        G.append(B)
    cab.append(para_fora(p.grade('Cilios', G, mEscuro, False, 20), (0, -1, 0)))
    xs = np.linspace(CAB.ex - CAB.ew * .9, CAB.ex + CAB.ew * .97, 26); up, lo = CAB.palp(xs); B = CAB.frente(xs * s, lo - .0003); B[:, 1] -= .0004; cab.append(p.tubo('Cilios', B, .00065 + .0004 * np.linspace(0, 1, 26), mLinha, 5))
    if not masc:
        for a, comp, sobe, gr in ((1.0, .0165, .50, .0030), (.90, .0125, .85, .0021), (.77, .0098, 1.2, .0017)):
            xo = CAB.ex + CAB.ew * a * .999; o = CAB.frente(np.array([xo * s]), np.array([CAB.palp(np.array([xo]))[0][0] + (.0014 if a == 1 else .0030)]))[0] + [0, -.0020, 0]; d = np.array([s * 1.0, -.30 + .25 * (a == 1), sobe]); d /= np.linalg.norm(d); tt = np.linspace(0, 1, 8)[:, None]; cab.append(p.tubo('Cilios', o - d * .002 + d * comp * tt + np.array([0, 0, .0032]) * tt ** 2, gr * (1 - tt[:, 0]) ** .7 + .00015, mEscuro, 6))
# ---------- sobrancelhas ----------
for s in (1, -1):
    K = np.array(CAB.f['sobr'], float); c = p.curva(np.stack([K[:, 0] * U * s, EZ - K[:, 1] * U, K[:, 2] * U], 1), 30); t = np.linspace(0, 1, 30); w = c[:, 2] * .5 * np.minimum(1, .80 + t * 4); ini = 3; w[:ini] *= np.array([.45, .80, .95]); cab.append(fita_('Sobrancelha', c[:, :2], w, .0026 * np.clip(w / .008, .15, 1), mSobr, n=9))
# ---------- dentes e língua (aparecem quando a boca abre) ----------
XB = CAB.bw * .86; D = []
for h_ in np.linspace(0, 1, 5):
    ln = []
    for u in np.linspace(-1, 1, 41): x = u * XB; b = frentep(x, float(CAB.linha(np.array([x]))[0]) + .001); ln.append((x * .96, b[1] + .0215 + .010 * u * u + .001 * h_ + .0010 * (1 - abs(math.sin(u * 4 * math.pi))) ** 4, float(CAB.linha(np.array([x * .9]))[0]) + .0065 - .0185 * (1 - .5 * u * u) * h_))
    D.append(ln)
mDente = mat('Dente', '#fffaf0', .22, Coat_Weight=.4); dentes = p.espessura(para_fora(p.grade('Dente', D, mDente), (0, -1, 0)), .004, -1); cab.append(dentes)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=(0, 0, 0)); li = bpy.context.object; li.name = 'Lingua'; li.data.materials.append(mat('Lingua', '#d4665c', .4)); yb = frentep(0, CAB.zm)[1]
for v in li.data.vertices: v.co = (v.co.x * XB * .55, yb + .048 + v.co.y * .024, CAB.zm - .016 + v.co.z * .006)
for f in li.data.polygons: f.use_smooth = True
cab.append(li)
# ---------- óculos: armação de acetato apoiada no nariz ----------
if C['oculos']:
    red = C['oculos'] == 'redondo'; cxo, hw, zt, zb = (16.6, 12.1, 8.7, 12.2) if red else (17.6, 12.5, 9.2, 12.4); cxo = cxo * U * CAB.ex / (15.6 * U); hw, zt, zb = hw * U, zt * U, zb * U; yn = float(frentep(0, EZ + .006)[1]) - .0095
    def aro(s, n=64):
        a = np.linspace(0, 2 * np.pi, n, endpoint=False); ca, sa = np.cos(a), np.sin(a); e = .86 if red else .74; x = np.sign(ca) * np.abs(ca) ** e * hw; z = np.where(sa > 0, np.abs(sa) ** e * zt, -np.abs(sa) ** .90 * zb); z = z + (.0035 if red else .0075) * np.clip(ca, 0, 1) ** 2 * np.clip(sa + .25, 0, 1); x = x + (.002 if red else .0048) * np.clip(ca, 0, 1) * np.clip(sa, 0, 1) - .004 * np.clip(-sa, 0, 1) * ca; X = cxo + x
        return np.stack([s * X, yn - .004 + 1.05 * X ** 2 + .0 * z, EZ + .002 + z], 1)
    folga = max(0, max(float(q[1] - (frentep(q[0], q[2])[1] - .0045)) for q in aro(1) if abs(q[0]) < .128)); yn -= min(folga, .022)
    for s in (1, -1):
        r = aro(s); w = .0038 + .0019 * np.clip((r[:, 2] - EZ) / .04, 0, 1) + (.0010 * np.clip((np.abs(r[:, 0]) - cxo) / hw, 0, 1) * (r[:, 2] > EZ)); cn = r.mean(0); cab.append(p.tubo('Armacao', r, w, mArmacao, 10, True, achat=1.0, cima=np.tile([0, -1, 0], (len(r), 1))))
        c = cn; V = [c + [0, -.004, 0]] + [c + (q_ - c) * f + [0, -.004 * (1 - f * f), 0] for f in (.5, 1) for q_ in r]; n = len(r); F = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + k, 1 + n + k, 1 + n + (k + 1) % n, 1 + (k + 1) % n) for k in range(n)]; cab.append(p.obj('Lente', V, F, mLente))
        e = r[np.argmax(s * r[:, 0] * 1.0 + .8 * r[:, 2])]; X_ = math.sqrt(CAB.W2(np.array([EZ + .02]))[0]) + .0045; haste = p.curva([e + [0, .001, -.002], e + [s * .004, .008, -.002], (s * X_, -.080, e[2] - .006), (s * (X_ + .001), -.01, EZ + .010), (s * (X_ - .002), .030, EZ - .004), (s * (X_ - .006), .052, EZ - .026)], 30); cab.append(p.tubo('Armacao', haste, np.interp(np.linspace(0, 1, 30), [0, .15, 1], [.0052, .0042, .0034]), mArmacao, 8, achat=.55, cima=np.tile([1, 0, 0], (30, 1))))
        cab.append(p.tubo('OuroOculos', [e + [-s * .003, -.0040, -.003], e + [-s * .003, -.0050, -.003]], [.0016, .0012], mBrinco, 8))
    r = aro(1); xi = r[:, 0].min(); yi_ = r[np.argmin(r[:, 0]), 1]; pt = p.curva([(xi + .001, yi_, EZ + .007), (xi * .5, yi_ - .002, EZ + .0125), (-xi * .5, yi_ - .002, EZ + .0125), (-xi - .001, yi_, EZ + .007)], 16); cab.append(p.tubo('Armacao', pt, .0042, mArmacao, 10))
# ---------- brincos: argolas penduradas no lóbulo ----------
if C['brinco']:
    g2_, fio = {'argolinha': (.0125, .0030), 'argola': (.0170, .0036), 'argola_grande': (.0250, .0042)}[C['brinco']]
    for s in (1, -1): o = LOBO[s]; t = np.linspace(0, 2 * np.pi, 40, endpoint=False); cab.append(p.tubo('Brinco', np.stack([o[0] + s * .002 + np.sin(t) * g2_ * .80 * s, o[1] - .004 - np.sin(t) * g2_ * .45, o[2] - g2_ * .90 + np.cos(t) * g2_], 1), fio * (1 + .25 * np.cos(t + np.pi)), mBrinco, 10, True))
