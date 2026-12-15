# Olhos, cílios, sobrancelhas, dentes, óculos e brincos. Executado dentro de pessoa.py.
def pt0(q): return corpo.ponto(corpo.formato(np.array([q], float), C)[0])   # ponto da cabeça original -> final
LG = C['larg']; olhos = []; EYE = {}
for s, l in ((1, 'L'), (-1, 'R')):
    c = pt0(corpo.OLHO2); c.x *= s; R = .0665
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=28, radius=R, location=(0, 0, 0)); o = bpy.context.object; o.name = 'Olho.' + l; bpy.ops.object.shade_smooth(); o.data.materials.append(mOlho)
    uv = o.data.uv_layers.active; ZI = .93  # íris maior que a da textura
    for lo in o.data.loops: v = o.data.vertices[lo.vertex_index].co; uv.data[lo.index].uv = (.5 + v.x / R * .5 * ZI, .5 + v.z / R * .5 * ZI) if v.y < 0 else (.02, .5)
    for v in o.data.vertices: v.co.x *= LG
    o.location = c; o.rotation_euler = (math.radians(1), 0, math.radians(3.0 * s)); olhos.append(o); EYE[s] = np.array(c)
bpy.context.view_layer.update(); BO = p.bvh(olhos)
def abertura(s, a0=-8, a1=188):  # contorno da abertura do olho, medido por raios
    c = Vector(EYE[s]); out = []
    for a in np.linspace(math.radians(a0), math.radians(a1), 40):
        d = Vector((math.cos(a) * s, 0, math.sin(a))); r = .012; ult = None
        while r < .085:
            o = c + d * r; o.y = -1; h = BV.ray_cast(o, Vector((0, 1, 0))); e = BO.ray_cast(o, Vector((0, 1, 0)))
            if h[0] is not None and (e[0] is None or h[0].y < e[0].y): ult = h[0].copy(); break
            r += .0006
        out.append(ult or c)
    return np.array(out)
for s in (1, -1):
    b = p.curva(abertura(s)[::2], 40); b = b + np.array([0, -.0012, .0006]); t = np.linspace(0, 1, 40); ci = C['cilios']
    cab.append(p.tubo('Cilios', b, (.0010 + (.0012 + .0024 * ci) * np.sin(np.pi * np.clip(1 - t * .93, 0, 1)) ** .6 * (1 - .45 * t)), mEscuro, 6))
    if ci:
        for k, i in enumerate((1, 4, 7)):
            o = b[i]; f = 1 - k / 5; d = np.array([s * (.80 - k * .12), -.45, .50 + k * .05]); L_ = .015 * f + .004; tt = np.linspace(0, 1, 7)[:, None]
            cab.append(p.tubo('Cilios', o + d * L_ * tt + np.array([0, 0, .010 * f]) * tt ** 2, .0030 * (1 - tt[:, 0]) ** .8 + .0002, mEscuro, 5))
    sb = []; gr = C['grossura_sobr']; masc = C['cilios'] == 0
    for x, z in (((.026, 1.378), (.052, 1.392), (.080, 1.396), (.108, 1.387), (.130, 1.366)) if not masc else ((.024, 1.366), (.050, 1.381), (.080, 1.388), (.110, 1.382), (.134, 1.364))): h = BV.ray_cast(Vector((s * x * LG / .94, -1, z)), Vector((0, 1, 0))); sb.append(np.array(h[0]) + [0, -.0015, 0])
    sb = p.curva(sb, 24); t = np.linspace(0, 1, 24); cab.append(p.tubo('Sobrancelha', sb, .0074 * gr * np.clip(np.minimum(t * 5 + .55, (1 - t) * 1.9 + .12), 0, 1), mSobr, 8, achat=.36, cima=np.tile([0, -1, .15], (24, 1))))

# ---------- boca: dentes e língua (aparecem quando a boca abre) ----------
QA = Q if C['aberta'] else QB; CA = p.obj('tmpA', QA, [tuple(f.vertices) for f in pele.data.polygons])
rim = lambda a, b: (lambda v: v[np.argsort(v[:, 0])])(QA[np.where(tem(a) & tem(b) & (P0[:, 1] < -.10))[0]])
sup = rim(44, 47); inf = rim(46, 48); sup = sup if len(sup) > 4 else QA[np.where(tem(47) & (P0[:, 1] < -.135))[0]]; XB = np.abs(sup[:, 0]).max() * .93
def labio(v, x): o = v[np.argsort(v[:, 0])]; return np.array([np.interp(x, o[:, 0], o[:, 1]), np.interp(x, o[:, 0], o[:, 2])])
D = []
for h_ in np.linspace(0, 1, 5):
    ln = []
    for u in np.linspace(-1, 1, 41):
        y, z = labio(sup, u * XB); alt = .0185 * (1 - .55 * u * u); ondu = .0011 * abs(math.sin(u * 4 * math.pi)) if h_ == 1 else 0
        ln.append((u * XB, y + .009 + .012 * u * u + .002 * h_ + .0012 * (1 - abs(math.sin(u * 4 * math.pi))) ** 4, z + .007 - alt * h_ + ondu))
    D.append(ln)
mDente = mat('Dente', '#fffaf0', .22, Coat_Weight=.4); dentes = p.grade('Dente', D, mDente, inverter=False); dentes = p.espessura(dentes, .004, -1); cab.append(dentes)
yi, zi = labio(inf, 0); bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=(0, 0, 0)); li = bpy.context.object; li.name = 'Lingua'; mLing = mat('Lingua', '#d4665c', .4); li.data.materials.append(mLing)
for v in li.data.vertices: v.co = (v.co.x * XB * .52, yi + .038 + v.co.y * .030, zi + .000 + v.co.z * .0085)
for f in li.data.polygons: f.use_smooth = True
cab.append(li); bpy.data.objects.remove(CA)

# ---------- óculos ----------
cy = float(BV.ray_cast(Vector((0, -1, 1.285)), Vector((0, 1, 0)))[0][1]) - .012
if C['oculos']:
    red = C['oculos'] == 'redondo'
    def aro(s):
        pts = []
        for a in np.linspace(0, 2 * np.pi, 56, endpoint=False):
            ca, sa = math.cos(a), math.sin(a); e = .95 if red else .82; x = math.copysign(abs(ca) ** e, ca) * (.0585 if red else .0625); z = math.copysign(abs(sa) ** e, sa) * (.0545 if red else .0495)
            if not red: z += .013 * max(ca, 0) * max(sa + .35, 0); x -= .006 * max(-sa, 0) * ca
            xx = (.0755 + x) * LG / .94; pts.append((s * xx, cy + .42 * xx ** 2 * 1.6, 1.2755 + z))
        return np.array(pts)
    for s in (1, -1):
        r = aro(s); cab.append(p.tubo('Armacao', r, .0040 + .0020 * np.clip((r[:, 2] - 1.27) / .05, 0, 1), mArmacao, 8, True))
        c = r.mean(0); V = [c + [0, -.004, 0]] + [c + (q_ - c) * f + [0, -.004 * (1 - f * f), 0] for f in (.5, 1) for q_ in r]; n = len(r)
        F = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + k, 1 + n + k, 1 + n + (k + 1) % n, 1 + (k + 1) % n) for k in range(n)]; cab.append(p.obj('Lente', V, F, mLente))
        e = r[np.argmax(s * r[:, 0] + .6 * r[:, 2])]; X_ = .166 * LG / .94; haste = p.curva([e, e + [s * .010, .012, .002], (s * X_, -.075, 1.300), (s * X_ * .98, .0, 1.292), (s * X_ * .9, .045, 1.262)], 24); cab.append(p.tubo('Armacao', haste, .0042, mArmacao, 8, achat=.6, cima=np.tile([1, 0, 0], (24, 1))))
        cab.append(p.tubo('OuroOculos', [e + [0, -.0062, 0], e + [0, -.0068, 0]], [.0024, .0018], mArmacao, 8))
    r = aro(1); xi = r[:, 0].min(); pt = p.curva([(xi, cy + .001, 1.283), (xi * .4, cy - .006, 1.291), (-xi * .4, cy - .006, 1.291), (-xi, cy + .001, 1.283)], 14); cab.append(p.tubo('Armacao', pt, .0042, mArmacao, 8))
# ---------- brincos ----------
if C['brinco']:
    g1, g2 = {'argolinha': (.010, .013), 'argola': (.013, .019), 'argola_grande': (.022, .030)}[C['brinco']]
    for s in (1, -1):
        h = BV.ray_cast(Vector((s * .4, .004, 1.232)), Vector((-s, 0, 0))); o = np.array(h[0]) if h[0] else np.array([s * .15, 0, 1.23]); t = np.linspace(0, 2 * np.pi, 28, endpoint=False)
        cab.append(p.tubo('Brinco', np.stack([np.full(28, o[0] + s * .006) + s * .004 * (1 - np.cos(t)), o[1] - .006 + np.sin(t) * g1, o[2] - g2 + np.cos(t) * g2], 1), .0031, mBrinco, 8, True))

# ---------- barba e bigode: volume sobre a própria pele, acompanha a boca ----------
def mascara_barba(O):  # O = posição no rosto original
    ax, y, z = np.abs(O[:, 0]), O[:, 1], O[:, 2]; ss = corpo.ss; pf = np.sqrt(np.clip(1 - (ax / .050) ** 2, 0, 1))
    lab = (ax < .050) * ss(z, 1.3785 - .017 * pf - .002, 1.3785 - .015 * pf) * (1 - ss(z, 1.3785 + .013 * pf, 1.3785 + .015 * pf + .001)) * (y < -.09)
    teto = np.interp(ax, [0, .012, .03, .045, .06, .075, .088, .11], [1.3985, 1.4015, 1.4005, 1.398, 1.392, 1.398, 1.425, 1.452])
    m = (1 - ss(z, teto - .003, teto + .0025)) * ss(z, 1.318, 1.334) * ss(-y, .008, .022)
    return m * (1 - lab)
