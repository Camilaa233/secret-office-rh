# Cabelos de cada pessoa: mechas modeladas uma a uma sobre o couro cabeludo. Executado dentro de pessoa.py.
C0 = Vector((0, .005, 1.315)); rng = np.random.default_rng(11); mechas = []
CORES = {'ondas': ('#3a2318', '#6f4427', '#d89a52', '#e8b56e'), 'ondas_medias': ('#6b2f17', '#96451f', '#c4682f', '#dd8a48'), 'liso_mel': ('#2e1a12', '#4d2b1b', '#8a5230', '#a8683c'), 'liso_preto': ('#17100e', '#1e1512', '#33241d', '#2a1d18'), 'cachos': ('#1c120f', '#2a1b15', '#49301f', '#3d281c'), 'topete': ('#22130e', '#38201a', '#553127', '#4a2b20')}
def couro(d, h=0): d = Vector(d).normalized(); r = BV.ray_cast(C0 + d * .6, -d); return (np.array(r[0]) if r[0] else np.array(C0 + d * .17)) + np.array(d) * h
def slerp(a, b, t): a = np.array(Vector(a).normalized()); b = np.array(Vector(b).normalized()); w = math.acos(np.clip(a @ b, -1, 1)); return (np.sin((1 - t) * w)[:, None] * a + np.sin(t * w)[:, None] * b) / math.sin(w)
def base_couro(cor, limites, esp=.006):  # base escura sob as mechas, para nunca aparecer o couro
    Vc = []
    for th in np.linspace(0, 1, 15):
        ln = []
        for az in np.linspace(0, 2 * np.pi, 48, endpoint=False):
            fr = abs(math.atan2(math.sin(az), math.cos(az))); lim = np.interp(fr, [0, .7, 1.1, 1.5, np.pi], limites); el = math.radians(90 - th * (90 - lim)); ln.append(couro((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)), esp * (1 - th ** 6) + .0005))
        Vc.append(ln)
    b = p.grade('Fios', Vc, mFios, True, 6); p.pintar(b, cor); mechas.append(b)
def longo(est):
    RAIZ, MEIO, MEL, PONTA = (np.array(lin(c)) for c in CORES[est]); cfg = dict(
        ondas=dict(risca=.20, comp=.885, onda=1.55, freq=1.75, vol=.062, larg=1.10, n=(9, 9, 8), frente=1.0, mel=1.0, fecha=.020),
        ondas_medias=dict(risca=.34, comp=1.010, onda=1.35, freq=1.40, vol=.072, larg=1.22, n=(9, 9, 8), frente=1.0, mel=1.0, fecha=.045),
        liso_mel=dict(risca=.16, comp=.775, onda=.14, freq=1.1, vol=.026, larg=1.05, n=(10, 10, 9), frente=.6, mel=.85, fecha=.045),
        liso_preto=dict(risca=.12, comp=.800, onda=.10, freq=1.0, vol=.022, larg=1.08, n=(10, 10, 9), frente=.4, mel=.7, fecha=.050),
        cachos=dict(risca=.10, comp=.965, onda=.0, freq=1, vol=.100, larg=.9, n=(9, 10, 10), frente=.6, mel=.6, fecha=.03))[est]
    risca = lambda t: np.array(Vector((cfg['risca'] * (1 - t) ** .8, -math.cos(math.radians(50 + t * 98)), math.sin(math.radians(50 + t * 98)))).normalized())
    def caminho(s, az, t0, h, comp, fase, onda):
        a = math.radians(az); lado = np.array([s * math.sin(a), -math.cos(a), -.10]); n1, n2 = 15, 27
        D_ = slerp(risca(t0), lado, np.linspace(0, 1, n1)); H = h * np.clip(np.linspace(.35, 2.2, n1), 0, 1); pts = [couro(d, hh) for d, hh in zip(D_, H)]
        u = np.array([s * math.sin(a), -math.cos(a), 0]); tg = np.array([-u[1], u[0], 0]); b0 = pts[-1]; rr = np.linalg.norm(b0[:2] - np.array([0, .005])); fr = 2 * math.pi * cfg['freq']
        for k in range(1, n2 + 1):
            t = k / n2; z = b0[2] + (comp - b0[2]) * t; env = min(1, t * 3.0) * onda
            rad = rr + cfg['vol'] * math.sin(min(1, t * 1.2) * math.pi * .55) - cfg['fecha'] * t ** 3 + .014 * env * math.cos(t * fr + fase); q_ = u * rad + tg * (.026 * env * math.sin(t * fr + fase)) + np.array([0, .005, 0]); q_[2] = z
            if z < 1.07: q_[1] *= 1 + .10 * t; q_[0] *= 1 - .05 * t
            pts.append(q_)
        return np.array(pts)
    def cor(t, az, mel):
        ini = .34 + .30 * (1 - mel) - (.26 if az < 84 else 0); g = np.clip((t - ini) / .45, 0, 1)[:, None]; g = g * g * (3 - 2 * g); c = RAIZ + (MEIO - RAIZ) * np.clip(t * 2.2 - .25, 0, 1)[:, None]; c = c + (MEL - c) * g * mel * cfg['mel']; return c + (PONTA - c) * np.clip((t - .72) / .28, 0, 1)[:, None] * mel * .6
    def acab(P, larg, grosso, c):
        t = np.linspace(0, 1, len(P)); raio = larg * np.minimum(np.clip(.42 + t * 2.6, 0, 1), np.clip((1 - t) * 2.5, 0, 1) ** .75 * .98 + .02)
        cima = np.array([np.array([q_[0], q_[1] - .005, max(0, (q_[2] - 1.315))]) for q_ in P]); cima /= np.linalg.norm(cima, axis=1, keepdims=True) + 1e-9; return p.tubo('Fios', P, raio, mFios, 9, achat=grosso, cima=cima, cor=c, uvu=1, uvv=3)
    def mecha(s, az, t0, h, larg, comp, fase, mel, onda=1., grosso=.42):
        P = p.curva(caminho(s, az, t0, h, comp, fase, onda * cfg['onda']), 36)
        for _ in range(2): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
        return acab(P, larg * cfg['larg'], grosso, cor(np.linspace(0, 1, 36), az, mel))
    def cacho(s, az, t0, h, comp, fase, mel, r=.0215, fio=.0135):  # espiral
        P = p.curva(caminho(s, az, t0, h, comp, 0, 0), 40); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = int(L_[-1] / .0062); q_ = np.linspace(0, L_[-1], n); B = np.stack([np.interp(q_, L_, P[:, i]) for i in range(3)], 1); t = q_ / L_[-1]
        T = np.gradient(B, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); out = B - np.array([0, .005, 1.25]); N = out - T * (out * T).sum(1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True); X = np.cross(T, N); a = q_ / .058 * 2 * np.pi + fase; e = r * np.clip(.25 + t * 2.6, 0, 1) * (1 - .35 * t)
        return p.tubo('Fios', B + N * (np.cos(a) * e)[:, None] + X * (np.sin(a) * e)[:, None], fio * np.clip(np.minimum(.5 + t * 4, (1 - t) * 9 + .15), 0, 1), mFios, 6, cor=cor(t, az, mel * .6), uvv=4)
    lim = cfg['comp']; enrola = est == 'cachos'
    for s in (1, -1):
        for cam, (h, larg) in enumerate(((.014, .050), (.031, .046), (.047, .036))):
            n = cfg['n'][cam]
            for k in range(n):
                f = (k + .5 * (cam % 2)) / n; az = 84 + 100 * f + rng.uniform(-3, 3); t0 = min(1, .10 + f); mel = np.clip(rng.uniform(.30, .95) + (.25 if cam == 2 else 0) - .25 * (cam == 0), 0, 1)
                cp = lim + (.03 if enrola else .075) * rng.random() - (0 if enrola else .02) + (.035 if cam == 2 else 0) - .02 * math.sin(f * math.pi); fs_ = 1.15 * k + cam * 1.15 + rng.uniform(-.2, .2)
                if enrola:
                    if cam == 0: mechas.append(mecha(s, az, t0, h, larg, cp + .06, fs_, .1))
                    for j in range(2 if cam else 1): mechas.append(cacho(s, az + j * 6.5, t0, h + .010 + .006 * j, cp + .10 * rng.random() - .02, rng.uniform(0, 6.3), mel))
                else: mechas.append(mecha(s, az, t0, h, larg * rng.uniform(.9, 1.12), cp, fs_, mel))
        F_ = ((77, .0, .024, .036, .045, 1.), (81, .03, .038, .030, .075, .95), (87, .06, .050, .030, .015, .85), (71, .0, .012, .026, .115, .8))
        for k, (az, t0, h, larg, dc, mel) in enumerate(F_):
            if enrola:
                mechas.append(mecha(s, az + 4, t0, h * .6, larg * .8, lim + dc + .12, 0, .1))
                for j in range(2): mechas.append(cacho(s, az + j * 5 + 2, t0 + .03 * j, h + .012, lim + dc + .05 * j, rng.uniform(0, 6.3), mel, .0190))
            else: mechas.append(mecha(s, az, t0, h, larg, lim + dc * (1 if cfg['onda'] > 1 else 1.2), 2.4 + k * .8 + (s > 0) * .5, mel * cfg['frente'], 1.05, .46))
    if enrola:  # cachinhos do alto da cabeça
        for k in range(26):
            a = rng.uniform(0, 2 * np.pi); el = rng.uniform(52, 86); d = np.array([math.sin(a) * math.cos(math.radians(el)), abs(math.cos(a)) * math.cos(math.radians(el)) * (1 if math.cos(a) < .3 else -.55), math.sin(math.radians(el))]); d2 = d + np.array([d[0] * 1.6 + .15 * np.sign(d[0]), d[1] * .6, -.35]); P = np.array([couro(slerp(d, d2, np.array([t]))[0], .020 + .022 * math.sin(t * math.pi)) for t in np.linspace(0, 1, 12)]); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); n = int(L_[-1] / .006); q_ = np.linspace(0, L_[-1], n); B = np.stack([np.interp(q_, L_, P[:, i]) for i in range(3)], 1); T = np.gradient(B, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); N = B - np.array(C0); N -= T * (N * T).sum(1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True); X = np.cross(T, N); t = np.linspace(0, 1, n); ph = q_ / .045 * 2 * np.pi + a
            mechas.append(p.tubo('Fios', B + N * (np.cos(ph) * .013)[:, None] + X * (np.sin(ph) * .015)[:, None], .0098 * np.clip(np.minimum(.4 + t * 5, (1 - t) * 6 + .2), 0, 1), mFios, 6, cor=np.tile(MEIO + (MEL - MEIO) * rng.uniform(0, .5), (n, 1)), uvv=3))
    base_couro(RAIZ * .8, [52, 46, 20, -16, -34] if not enrola else [56, 50, 24, -14, -34], .006 if not enrola else .016)
def topete():
    RAIZ, MEIO, MEL, PONTA = (np.array(lin(c)) for c in CORES['topete']); base_couro(MEIO * .8, [56, 50, 26, -10, -30], .013); rng = np.random.default_rng(5)
    def tufo(d0, vai, alt, larg, giro):  # mecha grossa que sobe e dobra
        d0 = np.array(Vector(d0).normalized()); b = couro(d0, .004); vai = np.array(vai, float); cima = d0 * .55 + np.array([0, 0, .6]); P = p.curva([b, b + cima * alt * .55 + vai * .18, b + cima * alt * .95 + vai * .55, b + cima * alt * .85 + vai * 1.0 + np.array([giro * .012, 0, 0]), b + cima * alt * .50 + vai * 1.22 + np.array([giro * .018, -.004, 0])], 22)
        t = np.linspace(0, 1, 22); c = RAIZ + (MEL - RAIZ) * np.clip(t * 1.3, 0, 1)[:, None] * rng.uniform(.55, 1); return p.tubo('Fios', P, larg * np.clip(np.minimum(.6 + t * 1.6, (1 - t) * 2.2 + .06), 0, 1), mFios, 9, achat=.62, cima=np.array([q_ - np.array(C0) + np.array([0, 0, .1]) for q_ in P]), cor=c, uvv=2)
    for el, n, alt, lg, ab in ((54, 6, .078, .044, 46), (66, 6, .078, .046, 64), (80, 6, .070, .046, 100), (98, 6, .055, .044, 80), (116, 6, .040, .040, 68), (134, 6, .028, .036, 60)):
        for k in range(n):
            f = (k + .5) / n * 2 - 1 + rng.uniform(-.05, .05); az = math.radians(f * ab); e = math.radians(el); y = -math.cos(e); d = (math.sin(az) * (1 - .25 * abs(math.cos(e))), y * math.cos(az) if el < 90 else y, math.sin(e) * (1 - .25 * abs(f)))
            fr = max(0, math.cos(e)); mechas.append(tufo(d, (.046 + .020 * rng.random() + f * .016, -.052 * fr + .030 * (1 - fr) * (el > 90), .0), alt * rng.uniform(.85, 1.12), lg * rng.uniform(.9, 1.1), rng.uniform(-1, 1)))
    for s in (1, -1):  # laterais curtas, penteadas para trás
        for lin_, (z0, n) in enumerate(((.50, 7), (.28, 7), (.05, 6))):
            for k in range(n):
                a = math.radians(74 + k * (106 / n) + lin_ * 5); d = np.array([s * math.sin(a), -math.cos(a), z0]); d2 = d + np.array([-.10 * s * (a > 1.9), .30, -.16]); D_ = slerp(d, d2, np.linspace(0, 1, 12)); t = np.linspace(0, 1, 12); P = np.array([couro(q_, .010 + .006 * math.sin(x * math.pi)) for q_, x in zip(D_, t)])
                mechas.append(p.tubo('Fios', P, .030 * np.clip(np.minimum(.5 + t * 2, (1 - t) * 2 + .1), 0, 1), mFios, 7, achat=.22, cima=np.array([q_ - np.array(C0) for q_ in P]), cor=np.tile(MEIO * rng.uniform(.75, 1.05), (12, 1)), uvv=1.5))
        P = p.curva([couro((s * math.sin(math.radians(a)), -math.cos(math.radians(a)), z), .004) for a, z in ((80, .18), (80, .02), (79, -.12))], 10); mechas.append(p.tubo('Fios', P, np.linspace(.017, .006, 10), mFios, 7, achat=.3, cima=np.array([q_ - np.array(C0) for q_ in P]), cor=np.tile(MEIO * .8, (10, 1))))
if C['cabelo'] == 'topete': topete()
elif C['cabelo']: longo(C['cabelo'])
cabelo = p.juntar('Cabelo', mechas) if mechas else None
