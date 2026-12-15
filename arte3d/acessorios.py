# Guarda-roupa comum: gorros, chifres, laço, tiara, cachecol, colar, penteados presos e objetos de mão. Uso: pessoa.py camila acessorios
mk = lambda n, c, r=.6, me=0, **k: mat(n, c, r, me, **k)
A_ = dict(verm=mk('AVermelho', '#a8272d', .85), verde=mk('AVerde', '#34513c', .85), pelo=mk('APelo', '#fbf7ef', .95), ouro=mk('AOuro', '#d9a441', .25, 1), rena=mk('ARena', '#7a5233', .8), rena2=mk('ARenaClaro', '#e3bb94', .85), creme=mk('ACreme', '#f4ecdf', .3), laranja=mk('ALaranja', '#e0742c', .25, Coat_Weight=.6), cafe=mk('ACafe', '#3b2114', .2), metal=mk('AMetal', '#c3c6ca', .3, .9), preto=mk('APreto', '#1b1b1f', .3), papel=mk('APapel', '#faf7f0', .85), madeira=mk('AMadeira', '#8a5a34', .55), marrom=mk('AMarrom', '#6b3519', .8), tecido=mk('ATecido', '#f2e6d3', .9), perola=mk('APerola', '#f6efe4', .18, Coat_Weight=1), sol=mk('ALenteSol', '#1a1310', .08, Coat_Weight=1), tela=mk('ATela', '#e9f0f6', .3), linha=mk('ALinha', '#b9a58e', .9), amar=mk('AAmarelo', '#d9b46a', .4), lapis=mk('ALapis', '#e0742c', .5))
OUT = {}
def pe(nome, *o): OUT.setdefault(nome, []).extend(o)
def bola_(c, r, m, esc=(1, 1, 1), seg=16): c = np.array(c, float); return p.grade('b', [[(c[0] + math.sin(t) * math.cos(a) * r * esc[0], c[1] + math.sin(t) * math.sin(a) * r * esc[1], c[2] + math.cos(t) * r * esc[2]) for a in L(0, 2 * np.pi, seg, endpoint=False)] for t in L(.001, math.pi - .001, seg // 2 + 2)], A_[m], True, 6)
def cx_(c, w, d, h, m, r=.003, rx=0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, w / 2.1, d / 2.1, h / 2.1); b.segments = 3; p.aplicar(o)
    for f in o.data.polygons: f.use_smooth = False
    o.data.materials.append(A_[m]); V = p.coords(o); p.mover(o, V @ np.array([[1, 0, 0], [0, math.cos(rx), math.sin(rx)], [0, -math.sin(rx), math.cos(rx)]]) + np.array(c)); return o
def rev(pr, m, c=(0, 0, 0), seg=28): return p.grade('r', [[(c[0] + math.cos(g) * r, c[1] + math.sin(g) * r, c[2] + z) for g in L(0, 2 * np.pi, seg, endpoint=False)] for r, z in pr], A_[m], True, 5)
# --- gorros: a aba segue a cabeça, inclinada para trás
def testa(a, f, dz=0): z = .50 - .32 * (1 - math.cos(a)) / 2 + dz; return couro((math.sin(a) * math.cos(math.asin(min(.95, z))), -math.cos(a) * math.cos(math.asin(min(.95, z))), min(.95, z)), f)
def gorro(nome, m, aba, pomp, alto, tomba, fino=1):
    AG = L(0, 2 * np.pi, 44, endpoint=False); B0 = np.array([testa(a, .040) for a in AG]); ce = B0.mean(0); V = [B0 - [0, 0, .010]]
    eixo = p.curva([ce, ce + [tomba[0] * .10, .010, alto * .42], ce + [tomba[0] * .42, .018, alto * .80], ce + [tomba[0] * .85, .020, alto * (.86 + tomba[1] * .05)], ce + [tomba[0] * 1.15, .020, alto * (.86 - tomba[1])]], 22)
    for k in range(1, 22):
        t = k / 21; r = (1 - t) ** (.80 if fino else .62) * .97 + .07 * t; T = eixo[min(k + 1, 21)] - eixo[k - 1]; T /= np.linalg.norm(T); q_ = Vector((0, 0, 1)).rotation_difference(Vector(T)).to_matrix(); w = min(1, t * 1.6); R_ = np.array(q_) * w + np.eye(3) * (1 - w); V.append(eixo[k] + ((B0 - ce) * [1, 1, max(0, 1 - t * 3)] * r) @ R_.T + np.stack([np.zeros(44), np.zeros(44), .004 * np.sin(AG * 3 + t * 9)], 1))
    pe(nome, p.subdiv(p.grade('g', V, A_[m], True, 7), 1)); P = np.array([testa(a, .046) for a in AG])
    if aba: rr = .0265 * (1 + .06 * np.sin(AG * 11)); pe(nome, p.tubo('aba', P, rr, A_[aba], 12, True))
    else:
        pe(nome, p.tubo('aba', P, .012, A_['verm'], 10, True))
        for k in range(12): a = k * np.pi / 6; q0 = testa(a, .050, -.0); d = np.array([math.sin(a), -math.cos(a), 0]); t_ = np.array([math.cos(a), math.sin(a), 0]); V2 = [[q0 + t_ * u * .030 * (1 - v) + d * (.004 + .012 * v) - np.array([0, 0, v * .045]) for u in (-1, 0, 1)] for v in L(0, 1, 5)]; pe(nome, p.espessura(p.grade('z', V2, A_['verm'], False, 6), .004, 0))
    pe(nome, bola_(eixo[-1] + [0, 0, -.010], *((.034, 'pelo') if pomp else (.018, 'ouro'))))
gorro('cab_gorro', 'verm', 'pelo', True, .285, (.150, .42)); gorro('cab_gorroDuende', 'verde', None, False, .33, (.10, .16))
# --- chifres de rena, laço, tiara
arco = p.curva([couro((math.sin(a), -.12, math.cos(a) * 1), .050) for a in L(-1.45, 1.45, 15)], 40); pe('cab_rena', p.tubo('arco', arco, .0065, A_['rena'], 8, achat=.6))
for s in (1, -1):
    b0 = couro((s * .42, -.12, 1), .046); P = p.curva([b0, b0 + [s * .020, 0, .055], b0 + [s * .060, -.004, .105], b0 + [s * .072, -.006, .170]], 20); pe('cab_rena', p.tubo('c', P, np.interp(L(0, 1, 20), [0, .8, 1], [.0145, .0105, .004]), A_['rena'], 10))
    for i, d, n in ((8, (s * .062, -.006, .030), .009), (12, (-s * .036, -.004, .055), .0085), (16, (s * .040, -.004, .038), .007)): pe('cab_rena', p.tubo('c', p.curva([P[i], P[i] + np.array(d) * .6 + [0, 0, -.004], P[i] + np.array(d)], 8), L(n, n * .35, 8), A_['rena'], 8))
    o0 = couro((s * .80, -.10, .72), .050); pe('cab_rena', p.espessura(p.grade('o', [[o0 + np.array([s * (v * .085), -.010 * (1 - u * u) * math.sin(v * 3.1), .020 * v + u * .026 * math.sin(math.pi * min(1, v * .86 + .14))]) for u in L(-1, 1, 7)] for v in L(0, 1, 9)], A_['rena'], False, 6), .010, 0), p.grade('o2', [[o0 + np.array([s * (v * .075 + .006), -.0095 - .010 * (1 - u * u) * math.sin(v * 3.1), .020 * v + u * .016 * math.sin(math.pi * min(1, v * .86 + .14))]) for u in L(-1, 1, 7)] for v in L(0.05, .95, 9)], A_['rena2'], False, 6))
def laco_(nome, c, e, m, frente=(0, -1, 0)):
    c = np.array(c)
    for s in (1, -1): pe(nome, p.tubo('l', p.curva([c, c + [s * .35 * e, -.1 * e, .28 * e], c + [s * .95 * e, 0, .36 * e], c + [s * 1.0 * e, 0, -.30 * e], c + [s * .35 * e, -.1 * e, -.20 * e], c], 26), .22 * e, A_[m], 10, achat=.35, cima=np.tile(frente, (26, 1)))); pe(nome, p.tubo('l', p.curva([c, c + [s * .25 * e, -.05 * e, -.45 * e], c + [s * .45 * e, 0, -.95 * e]], 12), L(.12 * e, .22 * e, 12), A_[m], 8, achat=.25, cima=np.tile(frente, (12, 1))))
    pe(nome, bola_(c + [0, -.08 * e, 0], .2 * e, m, (1, .7, 1)))
laco_('cab_laco', couro((.62, -.42, .80), .062), .062, 'verm')
t_ = p.curva([couro((math.sin(a), -.42, math.cos(a)), .047) for a in L(-1.35, 1.35, 17)], 48); pe('cab_tiara', p.tubo('t', t_, .0055, A_['ouro'], 8))
for k in range(5, 43, 3): h = .010 + .020 * math.sin((k - 5) / 37 * math.pi) ** 2; d = (t_[k] - np.array(C0)); d /= np.linalg.norm(d); pe('cab_tiara', p.tubo('t', [t_[k], t_[k] + d * h * .6, t_[k] + d * h], [.0040, .0030, .0012], A_['ouro'], 6), bola_(t_[k] + d * (h + .004), .0048 + .003 * (k == 23), 'perola', seg=10))
# --- cachecol e colar (seguem o peito)
def pesc(a, f, z): d = Vector((math.sin(a), -math.cos(a), 0)); h = BC.ray_cast(Vector((0, .008, z)) + d * .25, -d); return np.array([math.sin(a), -math.cos(a), 0]) * ((math.hypot(h[0][0], h[0][1] - .008) if h[0] else .06) + f) + [0, .008, z]
for z, f, r in ((1.052, .026, .026), (1.030, .034, .027)): pe('pesc_cachecol', p.tubo('k', [pesc(a, f, 1.058 + (z - 1.052)) * [1, 1, 0] + [0, 0, z - .014 * math.cos(a)] for a in L(0, 2 * np.pi, 40, endpoint=False)], r, A_['verm'], 12, True, achat=.85))
for x, z1, lado in ((.040, .80, 1), (.072, .85, 1)):
    P = p.curva([(lambda h: np.array(h[0] if h[0] else (x, -.1, z)) + [0, -.020, 0])(BC.ray_cast(Vector((x + (1.03 - z) * .05, -1, z)), Vector((0, 1, 0)))) for z in (1.03, .98, .93, .88, z1)], 20); pe('pesc_cachecol', p.tubo('k', P, .030, A_['verm'], 10, achat=.35, cima=np.tile([0, -1, 0], (20, 1))))
    for j in L(-.024, .024, 7): pe('pesc_cachecol', p.tubo('f', [P[-1] + [j, 0, 0], P[-1] + [j * 1.1, -.002, -.024]], .0028, A_['pelo'], 5))
    for q_ in (.62, .74, .86): i = int(q_ * 19); pe('pesc_cachecol', p.tubo('f', P[i:i + 2], .0308, A_['pelo'], 10, achat=.37, cima=np.tile([0, -1, 0], (2, 1))))
for k in range(34): a = k / 34 * 2 * np.pi; f = math.exp(-(math.atan2(math.sin(a), math.cos(a)) / .9) ** 2); pe('pesc_colar', bola_(pesc(a, .012 + .004 * f, 1.046 - .030 * f), .0075 + .002 * f, 'perola', seg=10))
# --- cabelo preso: base penteada para trás + coque, rabo de cavalo ou tranças
RA, MEI, MEL_ = (np.array(lin(c)) for c in ('#4a2c1d', '#7a4a2e', '#a56a42')); mechas.clear(); rng = np.random.default_rng(8); NU = np.array([0, .165, 1.375])
def puxa(d0, fim, h, larg, n=24): d0 = np.array(Vector(d0).normalized()); dN = np.array(Vector(fim - np.array(C0)).normalized()); D_ = slerp(d0, dN, L(0, 1, n)); t = L(0, 1, n); P = np.array([couro(q_, h * min(1, .45 + x * 2)) for q_, x in zip(D_, t)]); return p.tubo('Fios', P, larg * np.interp(t, [0, .12, .7, 1], [.55, 1, .8, .45]), mFios, 8, achat=.30, cima=P - np.array(C0), cor=RA + (MEI - RA) * (.3 + .5 * np.sin(t * 3))[:, None] * rng.uniform(.5, 1), uvv=2.5)
def preso(fins):
    for f_, lado in fins:
        for a in L(-178, 178, 40) if lado == 0 else L(2, 178, 22) * lado: r = math.radians(a); fr = abs(r); el = np.interp(fr, [0, .7, 1.1, 1.5, np.pi], [54, 48, 20, -12, -32]); mechas.append(puxa((math.sin(r) * math.cos(math.radians(el)), -math.cos(r) * math.cos(math.radians(el)), math.sin(math.radians(el))), f_, .014 + .004 * rng.random(), .030))
        if lado:
            for e in L(50, 88, 5): mechas.append(puxa((lado * .03, -math.cos(math.radians(e)), math.sin(math.radians(e))), f_, .019, .032))
    base_couro(RA * .8, [54, 48, 20, -14, -34], .010); o = p.juntar('Cab', list(mechas)); mechas.clear(); return o
def corda(P, r, cor_=MEI): return p.tubo('Fios', P, r, mFios, 9, achat=.8, cor=np.tile(cor_, (len(P), 1)), uvv=3)
pe('cabelo_coque', preso([(NU + [0, .0, .05], 0)])); cq = np.array([0, .178, 1.462])
for k in range(9): a = k * .70; ax1 = np.array([math.cos(a), 0, math.sin(a)]); ax2 = np.array([-math.sin(a) * .35, .95, math.cos(a) * .35]); t = L(0, 1.9 * np.pi, 22); pe('cabelo_coque', corda(cq + np.outer(np.cos(t), ax1) * .046 + np.outer(np.sin(t), ax2) * .040, .022, RA + (MEL_ - RA) * rng.uniform(.2, .8)))
pe('cabelo_rabo', preso([(NU + [0, .0, .045], 0)])); pe('cabelo_rabo', rev([(.026, -.012), (.032, 0), (.026, .012)], 'verm', (0, .180, 1.432)))
for k in range(16): a = k * 2.4; r = .030 * math.sqrt(k / 16); o_ = np.array([math.cos(a) * r, 0, math.sin(a) * r]); pe('cabelo_rabo', p.tubo('Fios', p.curva([(0, .168, 1.432) + o_ * .3, (0, .225, 1.440) + o_ * 1.2, (0, .262, 1.36) + o_ * 1.5, (0, .250, 1.22) + o_ * 1.6, (.004 * k - .03, .215, 1.04 + .02 * (k % 4)) + o_], 30), .021 * np.interp(L(0, 1, 30), [0, .2, .7, 1], [.6, 1, .9, .05]), mFios, 8, achat=.6, cor=RA + (MEL_ - RA) * np.clip(L(0, 1.2, 30), 0, 1)[:, None] * rng.uniform(.6, 1), uvv=4))
pe('cabelo_trancas', preso([(np.array([s * .135, .085, 1.235]), s) for s in (1, -1)]))
for s in (1, -1):
    E_x = p.curva([(s * .145, .080, 1.235), (s * .165, .045, 1.16), (s * .150, -.040, 1.06), (s * .128, -.095, .97), (s * .122, -.110, .89)], 70); t = L(0, 1, 70)
    for k in range(3): f = t * 2 * np.pi * 4.2 + k * 2.094; esp = np.stack([np.sin(f) * .021, np.sin(2 * f) * .011, np.zeros(70)], 1) * (1 - .3 * t)[:, None]; pe('cabelo_trancas', corda(E_x + esp, .0165 * (1 - .3 * t), RA + (MEL_ - RA) * (.35 + .3 * (k == 1))))
    pe('cabelo_trancas', rev([(.012, -.009), (.018, 0), (.012, .009)], 'verm', tuple(E_x[-1]))); pe('cabelo_trancas', p.tubo('Fios', p.curva([E_x[-1], E_x[-1] + [0, -.004, -.03], E_x[-1] + [0, 0, -.06]], 10), np.interp(L(0, 1, 10), [0, .4, 1], [.010, .019, .002]), mFios, 8, cor=np.tile(MEL_, (10, 1))))
# --- óculos de sol: mesmas armações, lente escura cheia
# --- objetos: origem no ponto de pega, frente para -y
pe('obj_caneca', rev([(.0001, 0), (.030, 0), (.033, .004), (.0345, .074), (.0335, .077), (.0315, .074), (.030, .066), (.0001, .066)], 'laranja', (0, 0, -.038)), rev([(.0305, 0), (.0001, .0004)], 'cafe', (0, 0, .029)), p.tubo('a', p.curva([(.033, 0, .022), (.056, 0, .018), (.056, 0, -.016), (.032, 0, -.020)], 16), .0058, A_['laranja'], 10))
pe('obj_notebook', cx_((0, 0, 0), .270, .185, .012, 'metal', .005), cx_((0, .012, .0065), .230, .090, .0015, 'preto', .0005), cx_((0, -.064, .0063), .080, .045, .001, 'creme', .0003)); rl = math.radians(105)
pe('obj_notebook', cx_((0, .092 + .090 * math.sin(rl - math.pi / 2), .006 + .090 * math.cos(rl - math.pi / 2)), .270, .007, .180, 'metal', .003, math.pi / 2 - rl)); tq = cx_((0, .092 + .090 * math.sin(rl - math.pi / 2) - .0042, .006 + .090 * math.cos(rl - math.pi / 2)), .252, .0012, .160, 'tela', .0003, math.pi / 2 - rl); pe('obj_notebook', tq)
pe('obj_presente', cx_((0, 0, 0), .185, .150, .115, 'verm', .004), cx_((0, 0, .062), .195, .160, .030, 'verm', .004), cx_((0, 0, .004), .026, .163, .148, 'ouro', .002), cx_((0, 0, .004), .198, .026, .148, 'ouro', .002)); laco_('obj_presente', (0, -.005, .092), .052, 'ouro')
pe('obj_celular', cx_((0, 0, 0), .058, .009, .118, 'preto', .007), cx_((0, -.0048, 0), .052, .001, .108, 'tela', .0004))
def folha(nome, c, w, h, rx, giro=0):
    o = [cx_((0, 0, 0), w, .0016, h, 'papel', .0004)] + [cx_((-w * .09 + (w * .05 if j == 0 else 0), -.0013, h * (.30 - j * .10)), w * (.5 if j == 0 else .62 - .12 * (j % 3)), .0008, .006 if j == 0 else .0035, 'lapis' if j == 0 else 'linha', .0002) for j in range(7)]; g_ = p.juntar('f', o); V = p.coords(g_); cg, sg = math.cos(giro), math.sin(giro); p.mover(g_, V @ np.array([[cg, 0, sg], [0, 1, 0], [-sg, 0, cg]]) + np.array(c)); pe(nome, g_)
pe('obj_prancheta', cx_((0, .004, 0), .185, .007, .250, 'madeira', .004), cx_((0, -.004, .116), .075, .012, .026, 'metal', .003), p.tubo('m', [(-.028, -.006, .130), (-.018, -.006, .142), (.018, -.006, .142), (.028, -.006, .130)], .003, A_['metal'], 6)); folha('obj_prancheta', (0, -.001, -.010), .158, .205, 0)
for k in range(3): folha('obj_curriculos', ((k - 1) * .020, k * .004, -k * .004), .155, .210, 0, (k - 1) * .10)
for k in range(4):
    m = 'tecido' if k % 2 else 'marrom'; z = -.045 + k * .031; pe('obj_uniformes', cx_((0, 0, z), .225 - .004 * k, .165, .029, m, .013), cx_((0, -.004, z - .003), .228 - .004 * k, .165, .003, 'marrom' if k % 2 else 'tecido', .001))
for k, m in enumerate(('laranja', 'verm', 'verde', 'ouro')): o = cx_((0, 0, 0), .098, .0025, .062, m, .006); V = p.coords(o); a = (k - 1.5) * .24; p.mover(o, V @ np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]) + [(k - 1.5) * .026, -k * .0035, .012 - abs(k - 1.5) * .006]); pe('obj_cartoes', o)
fin = []
for n_, l_ in OUT.items():
    l_ = [o for o in l_ if o]
    if any(o.data.color_attributes.get('Cor') for o in l_):
        for o in l_:
            if not o.data.color_attributes.get('Cor'): p.pintar(o, (1, 1, 1))
    fin.append(p.juntar(n_, l_))
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in fin]
bpy.ops.export_scene.gltf(filepath=f'{S}/acessorios_bruta.glb', use_selection=True, export_animations=False, export_vertex_color='MATERIAL', export_yup=True, export_image_format='AUTO')
for o in fin: print(o.name, len(o.data.polygons))
