# Cabeça nova, desenhada pela referência individual de cada pessoa (medidas em pixels da prancha, 1 px = U metros).
# Uma superfície contínua (contorno + perfil + nariz + pálpebras) é triangulada com linhas próprias em volta dos olhos e da boca.
import math, numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt
U = .0049; EZ = 1.281; CEN = np.array([0, -.005, 1.262]); R = .0665; TOPO = 1.497
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
def pchip(xs, ys):
    xs, ys = np.asarray(xs, float), np.asarray(ys, float); o = np.argsort(xs); xs, ys = xs[o], ys[o]; h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0: a, b = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i])
    def f(x):
        x = np.clip(x, xs[0], xs[-1]); i = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1); t = (x - xs[i]) / h[i]
        return (2 * t ** 3 - 3 * t ** 2 + 1) * ys[i] + (t ** 3 - 2 * t ** 2 + t) * h[i] * m[i] + (-2 * t ** 3 + 3 * t ** 2) * ys[i + 1] + (t ** 3 - t ** 2) * h[i] * m[i + 1]
    return f
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)

# contorno: meia-largura do rosto (px) em cada altura abaixo do olho; olho: (distância do centro, meia-largura, acima, abaixo, canto externo)
# boca: (meia-largura, altura dos cantos, altura do centro, lábio de cima, lábio de baixo, meia-largura colorida); sobr: pontos (x, altura, espessura)
FACE = {
 'marcia': dict(larg=((0, 28), (10, 28), (16, 27), (21, 25), (26, 21), (31.5, 14), (36.6, 0)), olho=(15.6, 8.4, 5.9, 6.1, 1.2), iris=.415, boca=(13.2, 17.2, 21.6, 2.2, 5.2, 10), nariz=(14.2, 4.9, 1), sobr=((8.2, -15.2, 4.2), (13, -17.6, 4.4), (18, -18, 3.9), (22.5, -15.8, 2.5), (25.5, -12.2, .5)), hx=0),
 'diego': dict(larg=((0, 33), (10, 32.6), (20, 31.8), (28, 30), (34, 26.5), (39, 20), (43.5, 10), (45.4, 0)), olho=(16.4, 8.7, 7.1, 6.8, .2), iris=.45, boca=(14.8, 20.6, 25, 1.9, 4.2, 12), nariz=(13.4, 7.3, 1.28), sobr=((8, -21.5, 6), (13, -23.3, 6.1), (19, -22.4, 5), (25, -18, 3.4), (28.6, -12.4, .7)), hx=0),
 'camila': dict(larg=((0, 29.6), (10, 29.5), (17, 28.6), (22, 27), (27, 24), (32, 18.5), (36.5, 11), (39.6, 0)), olho=(15.6, 8.5, 6.0, 6.4, 1.5), iris=.42, boca=(14.4, 19, 23.2, 2.3, 5.2, 10.8), nariz=(14.6, 5.5, 1.05), sobr=((7.6, -15.2, 4), (12.5, -18, 4.3), (18, -18.4, 3.9), (23, -15.4, 2.6), (26.6, -11, .5)), hx=0),
 'debora': dict(larg=((0, 29.2), (10, 29), (17, 28), (22, 26.3), (27, 23), (32, 17.4), (36, 10.5), (39.2, 0)), olho=(15.8, 8.5, 5.8, 6.1, 1.4), iris=.415, boca=(13.8, 18.4, 22.4, 2.3, 5.2, 10.8), nariz=(14.8, 5.2, 1), sobr=((8, -15.4, 3.8), (13, -18.5, 4), (18.6, -18.8, 3.6), (24, -15.6, 2.4), (27.4, -11.4, .5)), hx=0),
 'joao': dict(larg=((0, 28.5), (10, 28), (16, 27), (21, 25), (26, 21.8), (31, 16.5), (34.8, 10), (37, 0)), olho=(15.5, 8.2, 6.0, 6.1, .4), iris=.43, boca=(14.6, 16.8, 21.6, 1.8, 4.2, 11.5), nariz=(12.4, 6.1, 1.15), sobr=((7.4, -17.4, 5.6), (12.5, -19.2, 5.5), (18, -18.6, 4.6), (23, -15, 3.2), (26.6, -9.8, .7)), hx=0),
 'samyra': dict(larg=((0, 28), (9, 27.8), (14, 26.8), (19, 24.4), (24, 20), (28.5, 14.4), (32.4, 8), (35.4, 0)), olho=(14.8, 8.1, 5.7, 6.0, 1.4), iris=.42, boca=(13, 17, 20.6, 2.1, 4.7, 10), nariz=(12.6, 4.9, 1), sobr=((7.6, -14.6, 3.5), (12.5, -17, 3.8), (17.5, -17.2, 3.4), (22.5, -14.6, 2.2), (26, -10.6, .5)), hx=0),
 'werica': dict(larg=((0, 29.4), (10, 29), (16, 28), (21, 25.8), (26, 22), (31, 16), (35.4, 8.6), (38.2, 0)), olho=(16, 8.7, 6.2, 6.6, 2.1), iris=.43, boca=(14.4, 17.2, 21.6, 2.2, 4.9, 10.6), nariz=(13.4, 4.9, .98), sobr=((8.2, -14, 3.4), (13, -18, 4), (19, -20.2, 3.9), (24.5, -17.8, 2.6), (28.6, -13, .5)), hx=0),
}
MEIO = 1.335; ESQ = [(z, math.sqrt(max(0, 1 - ((z - MEIO) / (TOPO - MEIO)) ** 2.15))) for z in np.linspace(MEIO, TOPO, 12)]  # crânio arredondado

class Cabeca:
    def __init__(s, quem, masc, pescoco):
        f = s.f = FACE[quem]; s.masc = masc; s.pesc = pescoco; L = f['larg']; s.queixo = EZ - L[-1][0] * U; hw = L[0][1] * U
        s.W2 = pchip([EZ - d * U for d, _ in L] + [z for z, _ in ESQ], [(w * U) ** 2 for _, w in L] + [(k * hw) ** 2 for _, k in ESQ]); q = s.queixo; h = EZ - q
        pr = [(0, -.114, -.110), (.07, -.146, -.066), (.2, -.160, -.012), (.4, -.1655, .045), (.62, -.168, .088), (.8, -.168, .112), (1, -.168, .128)]
        zs = [q + a * h for a, _, _ in pr] + [1.31] + [z for z, _ in ESQ]; yf = [a for _, a, _ in pr] + [-.176] + [-.022 - .162 * k for _, k in ESQ]; yb = [a for _, _, a in pr] + [.138] + [-.022 + .163 * k for _, k in ESQ]
        yf, yb = np.array(yf), np.array(yb); s.YC = pchip(zs, (yf + yb) / 2); d2 = ((yb - yf) / 2) ** 2; d2[0] = d2[-1] = 0; s.D2 = pchip(zs, d2)
        e, hw_, a, b, c = f['olho']; s.ex, s.ew, s.eu, s.el, s.ec = e * U, hw_ * U, a * U, b * U, c * U; s.nz = EZ - f['nariz'][0] * U; s.nw = f['nariz'][1] * U; s.nk = f['nariz'][2]
        s.bw, zc, zm, lu, ll, lc = [v * U for v in f['boca']]; s.zc, s.zm, s.lu, s.ll, s.lc = EZ - zc, EZ - zm, lu, ll, lc
        y0 = s.frente0(np.array([s.ex]), np.array([EZ]))[0]; s.olho = np.array([s.ex, y0 - .0055 + R, EZ + (a - b) * U * .25])
    # ---- superfície
    def base(s, P):
        x, y, z = P.T; w = np.sqrt(np.maximum(s.W2(z), 1e-9)); d = np.sqrt(np.maximum(s.D2(z), 1e-9)); yy = y - s.YC(z); n = 2.0 + .42 * ss(-yy, -.02, .05) * ss(z, s.queixo + .01, s.queixo + .06) * (1 - ss(z, 1.36, 1.44))
        G = (np.abs(x / w) ** n + np.abs(yy / d) ** n) ** (1 / n); r = np.hypot(x, yy); out = np.where(G > 1e-6, r * (1 - 1 / np.maximum(G, 1e-6)), -np.minimum(w, d)); fora = (z < s.queixo) | (z > TOPO); return np.where(fora, np.maximum(out, np.maximum(s.queixo - z, z - TOPO)), out)
    def frente0(s, x, z): return s._frente(x, z, s.base)
    def _frente(s, x, z, fn):
        n = len(x); ys = np.linspace(-.27, .02, 117); y0 = np.full(n, .02); y1 = np.full(n, .02); achou = np.zeros(n, bool)
        for k in range(1, len(ys)):
            q = fn(np.stack([x, np.full(n, ys[k]), z], 1)) < 0; novo = q & ~achou; y0[novo] = ys[k - 1]; y1[novo] = ys[k]; achou |= q
        for _ in range(22): m = (y0 + y1) / 2; q = fn(np.stack([x, m, z], 1)) < 0; y1 = np.where(q, m, y1); y0 = np.where(q, y0, m)
        return (y0 + y1) / 2
    def sdf(s, P):
        f = s.base(P); ax = np.abs(P[:, 0]); y, z = P[:, 1], P[:, 2]; q = np.stack([ax, y, z], 1); k = s.nk
        # bochechas cheias e queixo
        zb = s.zc + .012; f = f - .0060 * np.exp(-(((ax - .080) / .034) ** 2 + ((z - zb) / .030) ** 2)) * ss(-y, .05, .10) - .0035 * np.exp(-((ax / .028) ** 2 + ((z - s.queixo - .022) / .018) ** 2)) * ss(-y, .09, .13)
        # cavidade entre sobrancelha e pálpebra, mais funda perto do nariz
        f = f + (.0062 + .003 * s.masc) * np.exp(-(((ax - s.ex * .50) / .022) ** 2 + ((z - EZ - .016) / .026) ** 2)) * ss(-y, .08, .12) + .0030 * np.exp(-(((ax - s.ex) / .04) ** 2 + ((z - EZ - s.eu - .018) / .010) ** 2)) * ss(-y, .05, .10)
        f = f - .0035 * np.exp(-(((ax - s.ex) / .05) ** 2 + ((z - EZ - s.eu - .050) / .016) ** 2)) * ss(-y, .05, .10)
        # nariz: ponte suave, ponta redonda e asas
        yn = -.168; cap = lambda a, b, r0, r1: (lambda t: np.linalg.norm(q - (np.array(a) + t[:, None] * (np.array(b) - np.array(a))), axis=1) - (r0 + (r1 - r0) * t))(np.clip(((q - np.array(a)) @ (np.array(b) - np.array(a))) / np.sum((np.array(b) - np.array(a)) ** 2), 0, 1))
        f = smin(f, cap((0, yn - .0135 * k, s.nz + .001), (0, yn + .0125, EZ + .006), .0130 * k ** .5, .0060), .022); f = smin(f, np.linalg.norm((q - [0, yn - .0175 * k, s.nz]) / [1.08, 1, .92], axis=1) - .0165 * k ** .8, .010)
        f = smin(f, np.linalg.norm((q - [s.nw - .0098 * k ** .5, yn - .004, s.nz - .0035]) / [1, 1.15, .88], axis=1) - .0098 * k ** .5, .009)
        # pálpebras abraçam o globo ocular
        do = np.linalg.norm(q - s.olho, axis=1); f = smin(f, do - (R + .0030), .012)
        # orelha some na cabeça: só o pescoço se une aqui
        f = smin(f, np.maximum(np.hypot(P[:, 0] / 1.04, (y + .008) / .98) - .0535 - .008 * s.masc, z - 1.17), .028); return f
    def raio(s, D):  # direção a partir do centro -> ponto da superfície
        n = len(D); ts = np.linspace(.30, .02, 141); t0 = np.full(n, .02); t1 = np.full(n, .02); achou = np.zeros(n, bool)
        for k in range(1, len(ts)): q = s.sdf(CEN + D * ts[k]) < 0; novo = q & ~achou; t0[novo] = ts[k]; t1[novo] = ts[k - 1]; achou |= q
        for _ in range(20): m = (t0 + t1) / 2; q = s.sdf(CEN + D * m[:, None]) < 0; t0 = np.where(q, m, t0); t1 = np.where(q, t1, m)
        return CEN + D * ((t0 + t1) / 2)[:, None]
    def frente(s, x, z): x, z = np.asarray(x, float), np.asarray(z, float); return np.stack([x, s._frente(x, z, s.sdf), z], 1)
    # ---- traços
    def palp(s, x):  # bordas da abertura do olho em x absoluto
        u = (x - s.ex) / s.ew; m = np.clip(1 - np.abs(u) ** 2.15, 0, 1); ci = np.where(u > 0, s.ec * u ** 2, -.0012 * u ** 2); return EZ + ci + s.eu * m ** .58, EZ + ci - s.el * m ** .60
    def margem(s, n=48):
        a = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.cos(a); x = s.ex + s.ew * np.sign(c) * np.abs(c) ** .92 * .9995; up, lo = s.palp(x); return np.stack([x, np.where(np.sin(a) >= 0, up, lo)], 1)
    def linha(s, x): u = np.clip(np.abs(x) / s.bw, 0, 1); return s.zm + (s.zc - s.zm) * u ** 2.1
    def labios(s, x):  # alturas do lábio de cima e de baixo
        u = np.abs(x) / s.lc; m = np.clip(1 - u ** 2, 0, 1); cup = 1 - .22 * np.exp(-(x / .0075) ** 2) + .10 * np.exp(-((np.abs(x) - .014) / .009) ** 2); return s.lu * m ** .8 * cup, s.ll * m ** .78
    def relevo(s, P):  # lábios, cantos da boca e vinco embaixo do lábio
        P = P.copy(); x, z = P[:, 0], P[:, 2]; fr = ss(-P[:, 1], .09, .115); zl = s.linha(x); hu, hl = s.labios(x); d = z - zl; bx = ss(s.bw * 1.04 - np.abs(x), 0, .004); g = np.exp(-(d / .0016) ** 2) * bx; dy = .0032 * g
        tu = np.clip(d / np.maximum(hu, 1e-5), 0, 1.3); dy -= np.where((d >= 0) & (hu > 1e-4), np.minimum(1, hu / .005) * .0046 * np.sin(np.pi * np.clip(tu * .72 + .28, 0, 1)) ** .9, 0)
        tl = np.clip(-d / np.maximum(hl, 1e-5), 0, 1.3); dy -= np.where((d < 0) & (hl > 1e-4), np.minimum(1, hl / .010) * .0072 * np.sin(np.pi * np.clip(tl * .78 + .22, 0, 1)) ** .9, 0)
        dy += .0050 * np.exp(-((x / .030) ** 2 + ((z - s.zm + s.ll + .0075) / .0062) ** 2)) + .0055 * np.exp(-(((np.abs(x) - s.bw) / .0055) ** 2 + ((z - s.zc) / .0065) ** 2)); dy += .0016 * np.exp(-((x / .0048) ** 2)) * ss(z, s.zm + .006, s.zm + .012) * (1 - ss(z, s.nz - .018, s.nz - .010))
        P[:, 1] += dy * fr; return P
    # ---- expressões (campos analíticos: servem para pele, barba e bigode)
    def abrir(s, P, ab=.034):
        X = P.copy(); x, y, z = P.T; u = np.abs(x) / s.bw; d = z - s.linha(x); fr = ss(-y, -.01, .07); lat = np.clip(1 - u ** 2.4, 0, 1); queixo = 1 - .45 * ss(-d, .012, .06); fim = ss(z, 1.07, 1.10)
        larga = np.exp(-(np.abs(x) / (s.bw * 1.35)) ** 4); desce = np.where(d <= 0, ab * queixo * fim * (lat + (larga - lat) * ss(-d, .0, .03)), 0); sobe = np.where(d > 0, .0045 * lat * np.exp(-(d / .014) ** 2), 0)
        X[:, 2] += (sobe - desce) * fr; X[:, 1] += np.where(d <= 0, .012 * desce / ab, 0) * fr; c = np.exp(-(((np.abs(x) - s.bw) / .016) ** 2 + (d / .016) ** 2)) * fr; X[:, 0] += np.sign(x) * .0035 * c; X[:, 2] += .0025 * c; return X
    def piscar(s, P):
        X = P.copy(); ax = np.abs(P[:, 0]); z = P[:, 2]; perto = (P[:, 1] < s.olho[1] + .01) & (np.abs(ax - s.ex) < s.ew * .9999 + .006); up, lo = s.palp(np.clip(ax, s.ex - s.ew * .9999, s.ex + s.ew * .9999)); H = .022; fech = lo + .14 * (up - lo); a = z - up
        cima = perto & (a > -.006) & (a < H); t = np.clip(a / H, 0, 1); nz = np.where(a >= 0, fech + (up + H - fech) * t, fech + a); lat = ss(s.ew + .006 - np.abs(ax - s.ex), 0, .008); nz = z + (nz - z) * lat; dx = ax - s.olho[0]; dz = nz - s.olho[2]; r0 = np.linalg.norm(np.stack([ax, P[:, 1], z], 1) - s.olho, axis=1)
        rr = np.maximum(r0, R + .0026); yy = s.olho[1] - np.sqrt(np.maximum(rr ** 2 - dx ** 2 - dz ** 2, 1e-6)); X[:, 2] = np.where(cima, nz, z); w = np.where(cima, (1 - ss(t, .55, 1)) * lat, 0); X[:, 1] = P[:, 1] + (np.minimum(yy, P[:, 1] + .03) - P[:, 1]) * w; return X

def proj(P):  # estereográfica a partir do topo: conforme, o pescoço vira a borda externa
    D = P - CEN; D = D / np.linalg.norm(D, axis=1, keepdims=True); k = np.sqrt((1 - D[:, 2]) / np.maximum(1 + D[:, 2], 1e-9)); h = np.hypot(D[:, 0], D[:, 1]) + 1e-12; return np.stack([D[:, 0] / h * k, D[:, 1] / h * k], 1)
def dentro(p, pol):
    x, y = p.T; r = np.zeros(len(p), bool); a = pol; b = np.roll(pol, -1, 0)
    for (x0, y0), (x1, y1) in zip(a, b): r ^= ((y0 > y) != (y1 > y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0 + 1e-30) + x0)
    return r
def malha(C, antigo, fino=1.0, barba=False):
    """antigo(dirs)->raio do pescoço atual. Devolve vértices, faces e índices úteis."""
    pts = []; edges = []; furos = []; tag = []
    def por(P, t): i = sum(len(q) for q in pts); pts.append(P); tag.extend([t] * len(P)); return np.arange(i, i + len(P))
    # borda do pescoço, colada no corpo
    A = np.linspace(0, 2 * np.pi, 72, endpoint=False); bo = por(C.pesc(A, 1.0280), 'borda'); [por(np.column_stack([C.pesc(A + .04 * (k % 2), min(z_, 1.066))[:, :2], np.full(72, z_)]), 'borda') for k, z_ in enumerate((1.0330, 1.0385, 1.0445, 1.0510, 1.0580, 1.0650))]; edges += list(zip(bo, np.roll(bo, -1)))
    # olhos
    mar = C.margem(); ce = np.array([C.ex, EZ]); marg = {}
    for s in (1, -1):
        for k, off in enumerate((0, .0016, .0036, .0062, .0095, .0135)):
            v = mar - ce; q = ce + v * (1 + off / np.linalg.norm(v, axis=1))[:, None]; ix = por(C.frente(q[:, 0] * s, q[:, 1]), 'olho%d' % k)
            edges += list(zip(ix, np.roll(ix, -1)))
            if k == 0: marg[s] = ix; furos.append(ix)
    # boca: linha dupla + fileiras acompanhando os lábios
    u = np.sin(np.linspace(-np.pi / 2, np.pi / 2, 45)); xb = u * C.bw; zl = C.linha(xb); hu, hl = C.labios(xb); eps = .00022 * (1 - u ** 8)
    cs = por(C.frente(xb, zl + eps), 'boca'); ci = np.concatenate([[cs[0]], por(C.frente(xb[1:-1], zl[1:-1] - eps[1:-1]), 'boca'), [cs[-1]]]); edges += list(zip(cs, cs[1:])) + list(zip(ci, ci[1:])); furos.append(np.concatenate([cs, ci[1:-1][::-1]]))
    for sn, h_, n_ in ((1, hu, 4), (-1, hl, 6)):
        for k in range(1, n_ + 3): t = k / n_; q = np.maximum(h_ * t, .0011 * k) if k <= n_ else np.maximum(h_, .0011 * n_) + .0016 * (k - n_); sel = slice(1, -1) if k < 3 else slice(2, -2); li_ = por(C.frente(xb[sel], (zl + sn * q)[sel]), 'labio'); edges += list(zip(li_, li_[1:]))
    # pontos livres: malha fina no rosto, média em volta, aberta no crânio
    def fib(n): i = np.arange(n) + .5; f_ = np.arccos(1 - 2 * i / n); t = np.pi * (1 + 5 ** .5) * i; return np.stack([np.cos(t) * np.sin(f_), np.sin(t) * np.sin(f_), np.cos(f_)], 1)
    ja = np.concatenate(pts);
    def zona(P):
        ax = np.abs(P[:, 0]); fr = P[:, 1] < -.06; nar = fr & (ax < .036) & (np.abs(P[:, 2] - C.nz) < .026); olh = fr & (np.abs(ax - C.ex) < C.ew + .020) & (np.abs(P[:, 2] - EZ) < .060); bo_ = fr & (ax < C.bw + .014) & (np.abs(P[:, 2] - C.zm) < .040); rosto = (P[:, 1] < .0) & (P[:, 2] < 1.40)
        return np.where(nar | bo_, 0, np.where(olh, 1, np.where(rosto, 2 if not barba else np.where(P[:, 2] < EZ - .02, 1, 2), 3)))
    for nv, esp in ((0, .0030), (1, .0042), (2, .0066), (3, .0125)):
        esp *= fino; D = fib(int(4 * np.pi * .155 ** 2 / (.87 * esp ** 2))); P = C.raio(D[D[:, 2] > -.985]); P = P[zona(P) == nv]
        from mathutils.kdtree import KDTree
        kd = KDTree(len(ja)); [kd.insert(q, i) for i, q in enumerate(ja)]; kd.balance(); d = np.array([kd.find(q)[2] for q in P]) if len(P) else np.zeros(0); P = P[d > esp * .62]; por(P, 'livre'); ja = np.concatenate([ja, P])
    P = np.concatenate(pts); p2 = proj(P); ok = np.ones(len(P), bool); fora = ~dentro(p2, p2[bo]); fora[bo] = False; ok &= ~fora
    for f_ in furos: q = dentro(p2, p2[f_]); q[f_] = False; ok &= ~q
    ix = np.cumsum(ok) - 1; P = P[ok]; p2 = p2[ok]; tag = [t for t, o in zip(tag, ok) if o]; conv = lambda a: ix[a]; furos = [conv(f_) for f_ in furos]; bo = conv(bo); cs, ci = conv(cs), conv(ci); marg = {k: conv(v) for k, v in marg.items()}
    v, e, F, ov, _, _ = delaunay_2d_cdt([Vector(q) for q in p2], [(int(ix[a]), int(ix[b])) for a, b in edges], [], 0, 1e-9); assert len(v) == len(P), (len(v), len(P)); orig = [o[0] for o in ov]; F = np.array([[orig[i] for i in f_] for f_ in F]); g = p2[F].mean(1); tira = ~dentro(g, p2[bo])
    for f_ in furos: tira |= dentro(g, p2[f_])
    F = F[~tira]; n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); vira = (n * (P[F].mean(1) - CEN)).sum(1) < 0; F[vira] = F[vira][:, ::-1]
    # pescoço: encosta no corpo existente
    w = (1 - ss(P[:, 2], 1.062, 1.086)) * np.where(P[:, 2] < 1.056, 1, np.hypot(P[:, 0], P[:, 1] + .008) < .085); alvo = C.pesc(np.arctan2(P[:, 1] + .008, P[:, 0]), np.clip(P[:, 2], 1.0280, 1.066)); alvo[:, 2] = P[:, 2]; P = P + (alvo - P) * w[:, None]; e_ = (.0007 - .0030 * (1 - ss(P[:, 2], 1.030, 1.0385))) * w; dr = P - [0, -.008, 0]; dr[:, 2] = 0; P = P + dr / (np.linalg.norm(dr, axis=1, keepdims=True) + 1e-9) * e_[:, None]
    E_ = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), axis=1), axis=0); gr = np.zeros(len(P)); np.add.at(gr, E_[:, 0], 1); np.add.at(gr, E_[:, 1], 1); liv = (1 - ss(P[:, 2], 1.100, 1.125)) * ss(P[:, 2], 1.0400, 1.0480) * (1 - ss(np.hypot(P[:, 0], P[:, 1] + .01), .095, .12))
    for _ in range(60): M = np.zeros_like(P); np.add.at(M, E_[:, 0], P[E_[:, 1]]); np.add.at(M, E_[:, 1], P[E_[:, 0]]); P = P + (M / gr[:, None] - P) * (liv * .6)[:, None]
    P = C.relevo(P); cor = {}; V = [P]; FF = [tuple(f_) for f_ in F]; n0 = len(P)
    # borda da pálpebra virada para dentro
    for s in (1, -1):
        m = marg[s]; c = C.olho * [s, 1, 1]; q = P[m] - c; r = np.linalg.norm(q, axis=1, keepdims=True); L1 = c + q / r * (R + .0006); L2 = c + q / r * (R - .0060); i1 = np.arange(n0, n0 + len(m)); i2 = i1 + len(m); V += [L1, L2]; n0 += 2 * len(m); cor.setdefault('rima', []).extend(i1); cor['rima'].extend(i2)
        for a, b in ((m, i1), (i1, i2)):
            for k in range(len(m)): j = (k + 1) % len(m); f_ = (a[k], a[j], b[j], b[k]); FF.append(f_ if s < 0 else f_[::-1])
    # parte de dentro da boca
    ant_s, ant_i = cs, ci; bs = P[cs]; bi = P[ci]
    for dy, dz in ((.0030, .0002), (.010, .004), (.030, .010), (.050, .006)):
        k = (1 - u ** 6)[:, None]; S = bs + np.stack([-xb * .02 * (dy / .05), np.full(45, dy), dz * k[:, 0]], 1); I = bi + np.stack([-xb * .02 * (dy / .05), np.full(45, dy), -dz * k[:, 0]], 1); i1 = np.arange(n0, n0 + 45); i2 = i1 + 45; V += [S, I]; n0 += 90; cor.setdefault('boca', []).extend(i1); cor['boca'].extend(i2)
        for k in range(44): FF.append((ant_s[k], ant_s[k + 1], i1[k + 1], i1[k])[::-1]); FF.append((ant_i[k], ant_i[k + 1], i2[k + 1], i2[k]))
        ant_s, ant_i = i1, i2
    for k in range(44): FF.append((ant_s[k], ant_s[k + 1], ant_i[k + 1], ant_i[k])[::-1])
    return np.concatenate(V), FF, dict(cor, sup=cs, inf=ci, marg=marg)

def orelha(C, s, tam=1.0, abre=42, dy=11):
    """Orelha em concha: borda enrolada, antélice, concha funda e lóbulo."""
    H = .0485 * tam; L_ = .064 * tam; zc = EZ - dy * U; w = math.sqrt(C.W2(np.array([zc]))[0]); be = math.radians(abre); ut = np.array([s * math.sin(be), math.cos(be), 0]); nt = np.array([s * math.cos(be), -math.sin(be), 0]); o = np.array([s * (w - .010), .004, zc]); nth = 40; V = []; tom = []
    perf = [(0, -.0105, 1), (.16, -.0105, 1), (.34, -.0085, .95), (.46, -.003, .7), (.58, .0018, .3), (.68, .0008, .35), (.77, -.0012, .5), (.85, .0016, .3), (.92, .0040, .1), (.975, .0034, 0), (1.0, .0002, 0), (.985, -.0038, 0), (.92, -.0072, 0), (.78, -.0100, 0), (.5, -.0135, 0)]
    for ip, (ro, h, t) in enumerate(perf):
        for k in range(nth):
            a = 2 * math.pi * k / nth; ca, sa = math.cos(a), math.sin(a); lob = 1 - .26 * ss(np.array([-sa]), .25, 1)[0] + .06 * max(sa, 0); ce = .24 * (1 - min(ro / .7, 1)); u_ = L_ * (.42 + .56 * ca * ro * lob - ce * .55); v = H * (sa * ro * (1.0 if sa > 0 else 1.02) - ce * .25 + .02)
            hh = h;
            if ca < -.1 and ro > .5 and ip <= 9: hh = h * (1 - ss(np.array([-ca]), .1, .7)[0]) - .002 * ss(np.array([-ca]), .1, .7)[0]
            if sa < -.55 and .4 < ro < .98 and ip <= 9: hh = hh * (1 - ss(np.array([-sa]), .55, .85)[0]) + .0022 * ss(np.array([-sa]), .55, .85)[0]
            q = o + ut * (u_ - .004) + np.array([0, 0, v]) + nt * (hh * tam * 1.15 - .0045 * (u_ / L_) ** 2 + .004); q[1] += .10 * v; V.append(q); tom.append(t * (1 if sa > -.6 else .4))
    F = []; n = len(perf)
    for i in range(n - 1):
        for k in range(nth): j = (k + 1) % nth; f_ = (i * nth + k, i * nth + j, (i + 1) * nth + j, (i + 1) * nth + k); F.append(f_ if s > 0 else f_[::-1])
    V = np.array(V); f0 = np.array(F[2 * nth:6 * nth]); n_ = np.cross(V[f0[:, 1]] - V[f0[:, 0]], V[f0[:, 2]] - V[f0[:, 0]]).sum(0)
    if n_ @ nt < 0: F = [f_[::-1] for f_ in F]
    lob = o + ut * (L_ * .30) + np.array([0, 0, -H * .86]); return np.array(V), F, np.array(tom), lob
