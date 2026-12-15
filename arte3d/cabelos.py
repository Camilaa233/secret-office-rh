# Cabelos por guias: cada pessoa tem a risca, a silhueta e as mechas da frente medidas na referência; as mechas são interpoladas entre as guias. Executado dentro de pessoa.py.
C0 = Vector((0, .0, 1.300)); rng = np.random.default_rng(11); mechas = []; pchip = cabeca.pchip
CORES = {'ondas': ('#37201a', '#653a20', '#dfa25a', '#efbd74'), 'ondas_medias': ('#4e2311', '#7d3b1a', '#dd8c42', '#eba65a'), 'liso_mel': ('#3a2015', '#5c3320', '#8f5630', '#a96c3f'), 'liso_preto': ('#1d120e', '#2a1a14', '#452d22', '#37241b'), 'cachos': ('#23150f', '#38231a', '#6a4330', '#553424'), 'topete': ('#2a1710', '#4a2a1b', '#7a4a31', '#643a26')}
def couro(d, h=0): d = Vector(d).normalized(); r = BV.ray_cast(C0 + d * .6, -d); return (np.array(r[0]) if r[0] else np.array(C0 + d * .17)) + np.array(d) * h
def slerp(a, b, t): a = np.array(Vector(a).normalized()); b = np.array(Vector(b).normalized()); w = math.acos(np.clip(a @ b, -1, 1)); return (np.sin((1 - t) * w)[:, None] * a + np.sin(t * w)[:, None] * b) / math.sin(w)
def reamostra(P, n): P = np.asarray(P, float); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); q_ = np.linspace(0, L_[-1], n); return np.stack([np.interp(q_, L_, P[:, i]) for i in range(3)], 1)
def base_couro(cor, linha, esp=.006):  # fundo escuro que segue a linha do cabelo; linha(az)->altura z do limite
    Vc = []
    for th in np.linspace(0, 1, 17):
        ln = []
        for az in np.linspace(0, 2 * np.pi, 64, endpoint=False):
            fr = abs(math.atan2(math.sin(az), math.cos(az))); el = math.radians(np.interp(fr, [0, .7, 1.1, 1.5, np.pi], linha)) if isinstance(linha, list) else math.atan2(linha(fr, math.sin(az)) - C0.z, .16); e = math.pi / 2 + (el - math.pi / 2) * th; ln.append(couro((math.sin(az) * math.cos(e), -math.cos(az) * math.cos(e), math.sin(e)), esp * (1 - th ** 5) - .0012 * (th > .99)))
        Vc.append(ln)
    b = p.grade('Fios', Vc, mFios, True, 6); p.pintar(b, cor); mechas.append(b)
px = lambda d: EZ - d * U
# risca (px, + = esquerda da pessoa); sil = silhueta (altura, meia-largura em px); frente = guias da borda do rosto: (x px, altura px, profundidade m)
EST = {
 'ondas': dict(risca=8, linha=-35, sil=((-46, 8), (-42, 21), (-34, 31), (-24, 38), (-12, 43), (0, 47), (10, 50), (20, 47), (32, 44), (45, 46), (60, 44), (82, 38)), fundo=.80, comp=.885, amp=.020, ondas=2.1, ini=.36, larg=.030,
   D=((8, -39.5, -0.135), (-6, -36, -0.168), (-19, -29, -0.163), (-27.5, -15, -0.130), (-35, -3, -0.087), (-44.5, 6, -0.055), (-46.5, 16, -0.042), (-42.5, 27, -0.044), (-39, 40, -0.073), (-39, 56, -0.112), (-33, 76, -0.125)),
   E=((8, -39.5, -0.135), (17, -36, -0.162), (24.5, -24, -0.152), (30, -9, -0.114), (38.5, 3, -0.064), (44.5, 12, -0.043), (44.5, 21, -0.041), (40, 31, -0.052), (39, 42, -0.078), (38, 58, -0.112), (32, 78, -0.125))),
 'ondas_medias': dict(risca=15, linha=-35, sil=((-47, 10), (-42, 26), (-34, 35), (-24, 41), (-12, 45), (0, 47), (12, 49), (24, 51), (36, 49), (46, 45), (54, 35)), fundo=.80, comp=1.012, amp=.026, ondas=2.5, ini=.26, larg=.031,
   D=((16, -40.5, -0.130), (0, -41.5, -0.172), (-14, -35, -0.176), (-22.5, -21, -0.160), (-30, -8, -0.112), (-42.5, 0, -0.072), (-47.5, 9, -0.047), (-43.5, 20, -0.041), (-46, 31, -0.052), (-44, 42, -0.078), (-38, 52, -0.088)),
   E=((16, -40.5, -0.130), (23, -37, -0.152), (28, -24, -0.143), (30.5, -9, -0.113), (37.5, 2, -0.066), (44.5, 11, -0.044), (43.5, 21, -0.041), (45, 31, -0.052), (43, 42, -0.078), (37, 52, -0.088))),
 'liso_mel': dict(risca=13, linha=-36, sil=((-46, 10), (-41, 24), (-33, 32), (-22, 38), (-10, 42), (4, 44), (20, 45), (45, 44), (70, 41), (104, 34)), fundo=.80, comp=.775, amp=.0035, ondas=1.2, ini=.4, larg=.030,
   D=((14, -39.5, -0.130), (-1, -38.5, -0.170), (-15, -33, -0.172), (-25, -19, -0.147), (-31.5, -5, -0.097), (-37.5, 8, -0.050), (-39.5, 22, -0.041), (-38, 38, -0.067), (-36, 58, -0.112), (-32, 80, -0.128), (-28, 100, -0.122)),
   E=((14, -39.5, -0.130), (20, -35, -0.154), (26, -22, -0.146), (30.5, -8, -0.112), (36.5, 6, -0.055), (39, 21, -0.041), (38, 38, -0.067), (36, 58, -0.112), (32, 80, -0.128), (28, 100, -0.122))),
 'liso_preto': dict(risca=-13, linha=-36, sil=((-46, 10), (-42, 22), (-34, 32), (-22, 38), (-10, 42), (4, 44), (20, 45), (45, 44), (70, 41), (100, 34)), fundo=.80, comp=.800, amp=.0020, ondas=1, ini=.4, larg=.030,
   D=((-13, -40.5, -0.130), (-19, -35, -0.156), (-25, -22, -0.148), (-29.8, -8, -0.112), (-36, 6, -0.055), (-39, 21, -0.041), (-38, 38, -0.067), (-36, 58, -0.112), (-32, 78, -0.128), (-28, 97, -0.122)),
   E=((-13, -40.5, -0.130), (1, -38.5, -0.172), (15, -32, -0.172), (25, -18, -0.142), (31, -4, -0.092), (37.5, 9, -0.047), (40, 24, -0.040), (38, 40, -0.073), (36, 60, -0.114), (32, 80, -0.128), (28, 97, -0.122))),
 'cachos': dict(risca=9, linha=-34, sil=((-48, 12), (-42, 28), (-32, 39), (-20, 45), (-8, 49), (6, 52), (20, 53), (36, 51), (52, 45), (66, 36)), fundo=.84, comp=.965, amp=0, ondas=1, ini=.4, larg=.026,
   D=((10, -39.5, -0.125), (-2, -37.5, -0.170), (-14, -32, -0.176), (-24, -19, -0.156), (-33, -6, -0.102), (-41.5, 6, -0.055), (-44.5, 20, -0.041), (-43, 36, -0.062), (-40, 50, -0.098), (-35, 62, -0.105)),
   E=((10, -39.5, -0.125), (18, -35, -0.160), (26, -23, -0.150), (32, -9, -0.113), (40.5, 5, -0.058), (44.5, 20, -0.041), (43, 36, -0.062), (40, 50, -0.098), (35, 62, -0.105)))}
def longo(est):
    RAIZ, MEIO, MEL, PONTA = (np.array(lin(c)) for c in CORES[est]); G = EST[est]; N = 38; sil = pchip([px(d) for d, _ in G['sil']], [w * U for _, w in G['sil']]); enrola = est == 'cachos'; kx = CAB.f['larg'][0][1] / 29
    def guia_auto(s, az, t0):  # nasce na risca (da frente ao topo da nuca), cobre o crânio e cai pela silhueta
        a = math.radians(az); xr = G['risca'] * U * (1 - .6 * t0); yr = -.135 + .205 * t0; rd = np.array([xr, yr, math.sqrt(max(.02, 1 - 0)) * .19 * 1.0]); rd[2] = .178 - .25 * (yr - .0) ** 2 * 4 * .5; D_ = slerp(rd, np.array([s * math.sin(a), -math.cos(a), -.03]), np.linspace(0, 1, 18)); pts = []
        for i, d in enumerate(D_):
            q_ = couro(d, .006 + .012 * min(1, i / 5)); rh = math.hypot(q_[0], q_[1]); ang = math.atan2(q_[0], -q_[1]); alvo = sil(q_[2]) * math.sqrt(1 / (math.sin(ang) ** 2 + (math.cos(ang) / G['fundo']) ** 2)) * .93; k = ss(np.array([i / 17.]), .10, .75)[0]; rh2 = rh + max(0, alvo - rh) * k; q_[:2] *= rh2 / max(rh, 1e-6); pts.append(q_)
        u = np.array([s * math.sin(a), -math.cos(a)]); f_ = math.sqrt(1 / (math.sin(a) ** 2 + (math.cos(a) / G['fundo']) ** 2)); z0 = pts[-1][2]
        for t in np.linspace(0, 1, 22)[1:]: z = z0 + (G['comp'] - z0) * t; r_ = sil(z) * f_ * .93; pts.append(np.array([u[0] * r_, u[1] * r_, z]))
        Pg = reamostra(pts, N)
        for _ in range(40): Pg[1:-1] = (Pg[:-2] + 2 * Pg[1:-1] + Pg[2:]) / 4
        return Pg
    def guia_frente(s): P = p.curva([(x * U * kx, y, px(d)) for x, d, y in G['D' if s < 0 else 'E']], 60); P[-1, 2] = G['comp']; return reamostra(P, N)
    def mechas_lado(s):
        gs = [(0, guia_frente(s))] + [(k + 1, guia_auto(s, az, t0)) for k, (az, t0) in enumerate(((96, .30), (122, .55), (150, .80), (180, 1.0)))]
        # a guia dos lados precisa encontrar a da frente na altura da raiz
        def em(f): i = min(int(f), len(gs) - 2); t = f - i; return gs[i][1] * (1 - t) + gs[i + 1][1] * t
        return em
    def onda(P, f, s, amp, fase=0, per=0):
        t = np.linspace(0, 1, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); out = P - np.array([0, .0, 0]); out[:, 2] = np.maximum(0, P[:, 2] - 1.30) * 1.2; out /= np.linalg.norm(out, axis=1, keepdims=True) + 1e-9; nn = out - T * (out * T).sum(1, keepdims=True); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; bb = np.cross(T, nn)
        e = ss(t, G['ini'] - .12, G['ini'] + .25) * amp; ph = 2 * np.pi * G['ondas'] * (t - G['ini']) / (1 - G['ini']) + fase; return P + bb * (np.sin(ph) * e)[:, None] * s + nn * (np.cos(ph) * e * .50 + e * .2)[:, None], nn
    def cor(t, f, mel, rnd):
        frente_ = math.exp(-(f / .55) ** 2)
        if est == 'ondas': g = np.clip(ss(t, .40 - .34 * frente_, .85 - .45 * frente_) * mel, 0, 1)
        elif est == 'ondas_medias': g = np.clip((.25 + .75 * ss(t, .05, .5)) * mel, 0, 1)
        elif est == 'liso_mel': g = np.clip(ss(t, .15, .8) * mel * .9, 0, 1)
        else: g = np.full(len(t), mel * .55)
        b = RAIZ + (MEIO - RAIZ) * np.clip(ss(t, .0, .35) * .8 + .2, 0, 1)[:, None]; c = b + (MEL - b) * g[:, None]; return (c + (PONTA - c) * (ss(t, .7, 1) * mel * .5)[:, None]) * rnd
    def mecha(P, nn, larg, grosso, c, uv=1, raiz=.62):
        t = np.linspace(0, 1, len(P)); raio = larg * np.minimum(raiz + (1 - raiz) * ss(t, 0, .22), np.clip((1 - t) / .30, 0, 1) ** .55 * .94 + .06); return p.tubo('Fios', P, raio, mFios, 8, achat=grosso, cima=nn, cor=c, uvu=uv, uvv=4)
    def cacho(P, f, mel, r, fio, fase, passo, mao=1):
        L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = max(12, int(L_[-1] / .0074)); q_ = np.linspace(0, L_[-1], n); B = np.stack([np.interp(q_, L_, P[:, i]) for i in range(3)], 1); t = q_ / L_[-1]; T = np.gradient(B, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); o_ = B.copy(); o_[:, 2] = np.maximum(0, B[:, 2] - 1.3); nn = o_ - T * (o_ * T).sum(1, keepdims=True); nn /= np.linalg.norm(nn, axis=1, keepdims=True); X = np.cross(T, nn); a = mao * (q_ / passo * 2 * np.pi * (1 + .12 * np.sin(q_ * 21 + fase))) + fase; e = r * (.45 + .55 * ss(t, 0, .2)) * (1 - .35 * ss(t, .8, 1))
        R_ = nn * np.cos(a)[:, None] + X * np.sin(a)[:, None]; return p.tubo('Fios', B + nn * (np.cos(a) * e * .85)[:, None] + X * (np.sin(a) * e)[:, None], fio * np.clip(np.minimum(.6 + t * 4, (1 - t) * 7 + .12), 0, 1), mFios, 5, achat=.60, cima=R_, cor=cor(t, f, mel, 1) * (1 + .38 * np.cos(a))[:, None], uvv=6)
    if enrola:  # cachos do alto, atravessando a risca
        for k in range(22):
            y = -.140 + .245 * (k % 11) / 10 + rng.uniform(-.008, .008); lado_ = 1 if k < 11 else -1; D_ = slerp((G['risca'] * U - lado_ * .030, y, .19), (G['risca'] * U + lado_ * .150, y * 1.05, .13), np.linspace(0, 1, 16)); P = reamostra([couro(d, .020 + .012 * math.sin(i / 15 * 3.1)) for i, d in enumerate(D_)], N); mechas.append(cacho(P, 2, rng.uniform(.1, .9), .0155, .0110, rng.uniform(0, 6.3), .045, lado_))
    for s in (1, -1):
        em = mechas_lado(s)
        if enrola:
            for f in np.linspace(.75, 4, 11): P = reamostra((em(f) * [.86, .86, 1])[:int(N * .78)], N); P2, nn = onda(P, f, s, 0); mechas.append(mecha(P2, nn, .042, .35, np.tile(RAIZ * .9, (N, 1))))
            for cam, (n, esc_) in enumerate(((8, .87), (15, .95), (19, 1.03))):
                for k in range(n):
                    f = min(4, max(0, (k + .33 * cam + rng.uniform(-.15, .15)) / (n - .4) * 4)); P = em(f); t = np.linspace(0, 1, N); P = P + P * [1, 1, 0] * ((esc_ - 1) * ss(t, .03, .35))[:, None]; corte = int(N * rng.uniform(.78, 1.0)); ini = int(N * (rng.uniform(.0, .16) if cam else rng.uniform(.02, .2))); P = reamostra(P[ini:corte], N); tt = np.linspace(0, 1, N); P = P + np.stack([np.sin(tt * 5 + k) * .010, np.cos(tt * 4.2 + 2 * k) * .010, 0 * tt], 1) * ss(tt, .1, .4)[:, None]
                    mechas.append(cacho(P, f, rng.uniform(.1, 1.0), rng.uniform(.0145, .0185), rng.uniform(.0098, .0118), rng.uniform(0, 6.3), rng.uniform(.041, .050), s))
            continue
        liso = G['amp'] < .01
        for cam, (n, esc_, larg) in enumerate(((11, .86, 1.25), (15, .95, 1.05), (12, 1.03, .80))):
            for k in range(n):
                f = min(4, max(0, (k + (.5 if cam == 1 else .15)) / (n - .6) * 4)); f = f if cam else max(f, .35); P = em(f); t = np.linspace(0, 1, N); P = P + P * [1, 1, 0] * (esc_ - 1) * ss(t, .02, .45)[:, None]; dz = rng.uniform(-.03, .05) if not liso else rng.uniform(-.012, .022); P[:, 2] += dz * ss(t, .55, 1)
                P, nn = onda(P, f, s, G['amp'] * rng.uniform(.85, 1.15), fase=f * 1.5 + cam * .9 + rng.uniform(-.25, .25) + (s > 0) * .7); mel = rng.uniform(.25, .75) if est == 'ondas_medias' else rng.uniform(.35, 1) if est == 'ondas' else rng.uniform(.05, .8); mel = max(mel, math.exp(-(f / .5) ** 2) * rng.uniform(.55, .95)) if est in ('ondas', 'ondas_medias') else mel
                if cam == 0: mel *= .4
                mechas.append(mecha(P, nn, G['larg'] * larg * rng.uniform(.9, 1.12), .34 if liso else .40, cor(t, f, mel, rng.uniform(.88, 1.1)), 1.2, .55 + .4 * min(1, f)))
        # mechinhas finas que contornam o rosto
        for j, (f, dl) in enumerate(((.02, .0), (.10, .006), (.22, .010))):
            P = em(f); t = np.linspace(0, 1, N); P = P + P * [1, 1, 0] * (.03 + .02 * j) * ss(t, .02, .3)[:, None]; P, nn = onda(P, f, s, G['amp'] * 1.1, fase=f * 1.5 + 1.2 + j * .5 + (s > 0) * .7); mechas.append(mecha(P, nn, G['larg'] * (.55 - .08 * j), .5, cor(t, f * .5, 1. - .15 * j, 1.06), .7))
    def linha(fr, sx): return float(np.interp(fr, [0, .55, .85, 1.05, 1.35, 1.75, np.pi], [px(G['linha'] - 4), px(G['linha'] - 2), px(G['linha'] + 5), px(-19), px(0), px(14), px(24)]))
    base_couro(RAIZ + (MEIO - RAIZ) * .35, linha, .013)
def topete():  # João: ondas grossas saindo da lateral e caindo para o lado, laterais curtas
    RAIZ, MEIO, MEL, PONTA = (np.array(lin(c)) for c in CORES['topete']); rg = np.random.default_rng(5)
    base_couro(MEIO * .80, lambda fr, sx: float(np.interp(fr, [0, .5, .8, 1.02, 1.22, 1.38, 1.62, 1.9, np.pi], [px(-33), px(-31), px(-25), px(-14), px(-4), px(4), px(-3), px(16), px(27)])), .011)
    def onda_(pts, larg, mel, amp=.0095, fase=0., grosso=.62, n=30):
        P = p.curva(pts, n); t = np.linspace(0, 1, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); o_ = P - np.array([0, .0, 1.33]); nn = o_ - T * (o_ * T).sum(1, keepdims=True); nn /= np.linalg.norm(nn, axis=1, keepdims=True); bb = np.cross(T, nn); P = P + bb * (np.sin(t * 2 * np.pi * 1.25 + fase) * amp)[:, None] + nn * (np.cos(t * 2 * np.pi * 1.25 + fase) * amp * .7)[:, None]
        c = RAIZ + (MEIO - RAIZ) * ss(t, 0, .3)[:, None]; c = c + (MEL - c) * (mel * (.45 + .55 * np.sin(np.pi * np.clip(t * 1.1, 0, 1))))[:, None]; mechas.append(p.tubo('Fios', P, larg * np.minimum(.55 + .45 * ss(t, 0, .25), np.clip((1 - t) / .28, 0, 1) ** .6 * .95 + .05), mFios, 10, achat=grosso, cima=nn, cor=c, uvu=1.2, uvv=2.5))
    X = lambda x, y, d: np.array([x * U, y, px(d)])
    # camadas do topo: nascem perto da risca (esquerda) e varrem para a direita da pessoa, de trás para a frente
    for k, y0 in enumerate(np.linspace(.115, -.125, 14)):
        f = k / 13; alto = -46.5 - 6.5 * math.sin(min(1, f * 1.05) * math.pi * .62); onda_([X(17, y0 + .02, -37 - 2 * f), X(11, y0 - .004, alto + 3), X(-2, y0 - .016 - .012 * f, alto), X(-17, y0 - .020 - .016 * f, alto + 6), X(-29, y0 - .012 - .018 * f, alto + 17), X(-33.5, y0 - .004 - .012 * f, alto + 27 - 3 * f)], .0265 * rg.uniform(.85, 1.15), rg.uniform(.1, .9), fase=k * 1.9)
    for k, y0 in enumerate(np.linspace(.10, -.12, 11)):
        f = k / 10; alto = -50 - 6 * math.sin(f * math.pi * .7); onda_([X(13, y0 + .015, -40), X(7, y0, alto + 2), X(-6, y0 - .018, alto), X(-19, y0 - .024, alto + 8), X(-28, y0 - .020, alto + 19)], .0215 * rg.uniform(.85, 1.15), rg.uniform(.3, 1), fase=k * 2.3 + 1)
    # franja: ondas que passam pela testa
    for pts, l, m in (([X(15, -.130, -37), X(9, -.168, -43), X(-4, -.196, -43), X(-16, -.196, -35), X(-25, -.176, -27), X(-31, -.145, -24)], .036, .75), ([X(13, -.145, -35), X(6, -.180, -38), X(-5, -.200, -35), X(-15, -.194, -28.5), X(-23, -.174, -24)], .029, .95), ([X(17, -.115, -40), X(12, -.150, -48), X(0, -.180, -51), X(-14, -.180, -45), X(-27, -.152, -35), X(-34, -.115, -27)], .036, .55), ([X(10, -.155, -34), X(3, -.185, -35), X(-5, -.194, -30.5), X(-13, -.187, -26)], .020, .7)): onda_(pts, l, m, .0085, rg.uniform(0, 6))
    for k in range(5): onda_([X(16.5, -.140 + .020 * k, -33.5 - k), X(12, -.150 + .022 * k, -41), X(3, -.172 + .026 * k, -43 - k), X(-8, -.180 + .028 * k, -39)], .024, rg.uniform(.2, .7), .004, k); onda_([X(13.5, -.140 + .020 * k, -33.5 - k), X(18, -.142 + .022 * k, -40), X(26, -.135 + .026 * k, -37), X(31, -.118 + .028 * k, -28)], .022, rg.uniform(.2, .7), .004, k)
    # lado da risca: ondas menores para cima e para fora
    for k, y0 in enumerate(np.linspace(.10, -.115, 10)): f = k / 9; onda_([X(15, y0, -40), X(21, y0 - .006, -44 - 2 * math.sin(f * 3)), X(29, y0 - .008, -39), X(34.5, y0 - .004, -29), X(34, y0 + .004, -20)], .0215 * rg.uniform(.9, 1.1), rg.uniform(.15, .85), .0075, k * 2.1)
    for s in (1, -1):  # cachos baixos sobre a orelha
        for k, y0 in enumerate(np.linspace(.10, -.080, 9)): onda_([X(s * 29, y0 + .004, -34), X(s * 34.5, y0 - .004, -28), X(s * 35, y0 - .008, -21 - 2 * math.sin(k * 2)), X(s * 30.5, y0 - .008, -14 - 4 * math.sin(k * 2))], .0185 * rg.uniform(.9, 1.1), rg.uniform(.1, .7), .0065, k * 2.3)
    for k in range(14): a = math.radians(-66 + 10.2 * k); r_ = .150; onda_([np.array([math.sin(a) * r_ * .75, math.cos(a) * r_ * .80, px(-38)]), np.array([math.sin(a) * r_ * 1.02, math.cos(a) * r_ * 1.08, px(-30)]), np.array([math.sin(a) * r_ * 1.04, math.cos(a) * r_ * 1.10, px(-18)]), np.array([math.sin(a) * r_ * .93, math.cos(a) * r_ * .98, px(-7)])], .0195 * rg.uniform(.9, 1.1), rg.uniform(.1, .7), .0065, k * 2.4)
if C['cabelo'] == 'topete': topete()
elif C['cabelo']: longo(C['cabelo'])
cabelo = p.juntar('Cabelo', mechas) if mechas else None
